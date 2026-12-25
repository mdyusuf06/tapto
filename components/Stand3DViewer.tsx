"use client";

import React, {
  Component,
  ErrorInfo,
  ReactNode,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Center, ContactShadows, OrbitControls, useTexture } from "@react-three/drei";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  FLAGSHIP_STANDS,
  StandModeId,
  StandViewPreset,
} from "@/lib/tapto-data";

// Preload all 3 stand front textures immediately so switching models never flashes
for (const stand of FLAGSHIP_STANDS) {
  useTexture.preload(stand.texturePath);
}

// Exact physical proportions: 4 units wide x 6 units tall,
// angled at 72 deg from horizontal (18 deg backward lean from vertical),
// 2.8 unit flat bottom foot with smooth rounded bend radius.
const STAND_WIDTH = 4.0;
const STAND_HEIGHT = 6.0;
const BASE_DEPTH = 2.8;
const ACRYLIC_THICKNESS = 0.14;
const BEND_OUTER_RADIUS = 0.18;
const TILT_RAD = ((90 - 72) * Math.PI) / 180; // 18° backward lean (72° stand angle)
const PIVOT_Z = 1.45;
const MAX_POINTER_TILT_RAD = THREE.MathUtils.degToRad(4); // max ±4° subtle desktop tilt

interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

// Centered at origin [0, 0, 0] with fov: 36 so the full stand sits squarely on the pedestal from frame 1
const INITIAL_HERO_POSE: CameraPose = {
  position: [0.6, 0.15, 5.2],
  target: [0, 0, 0],
};

const CAMERA_POSES: Record<StandViewPreset, CameraPose> = {
  front: {
    position: [0.05, 0.15, 5.25],
    target: [0, 0, 0],
  },
  side: {
    position: [5.2, 0.15, 0.2],
    target: [0, 0, 0],
  },
  back: {
    position: [0.2, 0.15, -5.2],
    target: [0, 0, 0],
  },
};

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("WebGL fallback active:", error.message, info);
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function buildExactLStandGeometry() {
  const sinT = Math.sin(TILT_RAD);
  const cosT = Math.cos(TILT_RAD);

  const cz = PIVOT_Z - BEND_OUTER_RADIUS;
  const cy = BEND_OUTER_RADIUS;

  const tBotZ = cz;
  const tBotY = 0;

  const tFrontZ = cz + BEND_OUTER_RADIUS * cosT;
  const tFrontY = cy + BEND_OUTER_RADIUS * sinT;

  const topFrontZ = tFrontZ - STAND_HEIGHT * sinT;
  const topFrontY = tFrontY + STAND_HEIGHT * cosT;

  const topBackZ = topFrontZ - ACRYLIC_THICKNESS * cosT;
  const topBackY = topFrontY - ACRYLIC_THICKNESS * sinT;

  const rearZ = PIVOT_Z - BASE_DEPTH;

  const backOriginZ = tFrontZ - ACRYLIC_THICKNESS * cosT;
  const backOriginY = tFrontY - ACRYLIC_THICKNESS * sinT;
  const sInner = (ACRYLIC_THICKNESS - backOriginY) / cosT;
  const innerCreaseZ = backOriginZ - sInner * sinT;
  const innerCreaseY = ACRYLIC_THICKNESS;

  const shape = new THREE.Shape();
  shape.moveTo(rearZ, 0);
  shape.lineTo(tBotZ, tBotY);
  shape.absarc(cz, cy, BEND_OUTER_RADIUS, -Math.PI / 2, TILT_RAD, false);
  shape.lineTo(topFrontZ, topFrontY);
  shape.lineTo(topBackZ, topBackY);

  const fillet = 0.04;
  shape.lineTo(innerCreaseZ - fillet * sinT, innerCreaseY + fillet * cosT);
  shape.quadraticCurveTo(
    innerCreaseZ,
    innerCreaseY,
    innerCreaseZ - fillet,
    innerCreaseY
  );
  shape.lineTo(rearZ, ACRYLIC_THICKNESS);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: STAND_WIDTH,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 18,
  });

  geom.translate(0, 0, -STAND_WIDTH / 2);
  geom.rotateY(-Math.PI / 2);
  geom.computeVertexNormals();

  const backFaceHeight = Math.hypot(
    topBackZ - innerCreaseZ,
    topBackY - innerCreaseY
  );

  return {
    geometry: geom,
    frontAnchor: [0, tFrontY, tFrontZ] as [number, number, number],
    backAnchor: [0, innerCreaseY, innerCreaseZ] as [number, number, number],
    backFaceHeight,
  };
}

interface StandMeshProps {
  texturePath: string;
  selectedMode: StandModeId;
  pointerTargetRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  isVisible: boolean;
  isInteractive: boolean;
}

function StandMesh({
  texturePath,
  selectedMode,
  pointerTargetRef,
  isMobile,
  isVisible,
  isInteractive,
}: StandMeshProps) {
  const loadedTexture = useTexture(texturePath);
  const groupRef = useRef<THREE.Group | null>(null);
  const { invalidate } = useThree();
  const modeSpringRef = useRef({ yawOffset: 0, velocity: 0 });
  const prevModeRef = useRef<StandModeId>(selectedMode);
  const idlePhaseRef = useRef(0);

  const frontTexture = useMemo(() => {
    const tex = loadedTexture.clone();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [loadedTexture]);

  useEffect(() => {
    return () => {
      frontTexture.dispose();
    };
  }, [frontTexture]);

  useEffect(() => {
    if (prevModeRef.current !== selectedMode) {
      prevModeRef.current = selectedMode;
      modeSpringRef.current.yawOffset = 0.22;
      modeSpringRef.current.velocity = 0;
      invalidate();
    }
  }, [selectedMode, invalidate]);

  useEffect(() => {
    if (!isInteractive && isVisible) {
      invalidate();
    }
  }, [isInteractive, isVisible, invalidate]);

  const { geometry, frontAnchor, backAnchor, backFaceHeight } = useMemo(
    () => buildExactLStandGeometry(),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || !isVisible) return;

    const dt = Math.min(delta, 0.05);
    let needsMoreFrames = false;

    const spring = modeSpringRef.current;
    if (Math.abs(spring.yawOffset) > 0.0008 || Math.abs(spring.velocity) > 0.0008) {
      const stiffness = 140;
      const damping = 16;
      const accel = -stiffness * spring.yawOffset - damping * spring.velocity;
      spring.velocity += accel * dt;
      spring.yawOffset += spring.velocity * dt;
      needsMoreFrames = true;
    } else {
      spring.yawOffset = 0;
      spring.velocity = 0;
    }

    const targetTiltX =
      isMobile || isInteractive
        ? 0
        : -pointerTargetRef.current.y * MAX_POINTER_TILT_RAD;
    const targetTiltY =
      isMobile || isInteractive
        ? 0
        : pointerTargetRef.current.x * MAX_POINTER_TILT_RAD;

    let idleOscillationY = 0;
    if (!isInteractive) {
      idlePhaseRef.current += dt * 0.72;
      idleOscillationY = Math.sin(idlePhaseRef.current) * 0.24;
      needsMoreFrames = true;
    }

    const goalRotY = targetTiltY + spring.yawOffset + idleOscillationY;
    const nextRotX = THREE.MathUtils.damp(group.rotation.x, targetTiltX, 6.5, dt);
    const nextRotY = THREE.MathUtils.damp(group.rotation.y, goalRotY, 7.0, dt);

    if (
      Math.abs(nextRotX - targetTiltX) > 0.0005 ||
      Math.abs(nextRotY - goalRotY) > 0.0005
    ) {
      needsMoreFrames = true;
    }

    group.rotation.x = nextRotX;
    group.rotation.y = nextRotY;

    if (needsMoreFrames) {
      invalidate();
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]} scale={0.45}>
      <Center>
        <group>
          {/* Pure Bright White Cast Acrylic Body (L-Bend) */}
          <mesh geometry={geometry} castShadow receiveShadow>
            <meshStandardMaterial
              color="#ffffff"
              roughness={0.18}
              metalness={0.02}
              emissive="#ffffff"
              emissiveIntensity={0.08}
            />
          </mesh>

          {/* Front Graphic Plane (2:3 exact 4x6 face) */}
          <group position={frontAnchor} rotation={[-TILT_RAD, 0, 0]}>
            <mesh position={[0, STAND_HEIGHT / 2, 0.014]}>
              <planeGeometry args={[STAND_WIDTH - 0.02, STAND_HEIGHT - 0.02]} />
              <meshStandardMaterial
                map={frontTexture}
                roughness={0.35}
                metalness={0.0}
              />
            </mesh>
          </group>

          {/* Reverse Side: Subtle Translucent Ghosted Imprint on Glossy White Acrylic */}
          <group position={backAnchor} rotation={[-TILT_RAD, 0, 0]}>
            <mesh
              position={[0, backFaceHeight / 2, -0.014]}
              rotation={[0, Math.PI, 0]}
              scale={[-1, 1, 1]}
            >
              <planeGeometry args={[STAND_WIDTH - 0.04, backFaceHeight - 0.04]} />
              <meshBasicMaterial
                map={frontTexture}
                transparent
                opacity={0.075}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      </Center>
    </group>
  );
}

interface DemandCameraRigProps {
  activePreset: StandViewPreset | null;
  transitionNonce: number;
  isVisible: boolean;
  isInteractive: boolean;
  pointerInvalidateSignal: number;
}

function DemandCameraRig({
  activePreset,
  transitionNonce,
  isVisible,
  isInteractive,
  pointerInvalidateSignal,
}: DemandCameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { invalidate } = useThree();
  const isAnimatingRef = useRef(false);
  const goalPosRef = useRef(new THREE.Vector3(...INITIAL_HERO_POSE.position));
  const goalTargetRef = useRef(new THREE.Vector3(...INITIAL_HERO_POSE.target));

  useEffect(() => {
    if (pointerInvalidateSignal > 0 && isVisible) {
      invalidate();
    }
  }, [pointerInvalidateSignal, isVisible, invalidate]);

  useEffect(() => {
    if (!activePreset || transitionNonce === 0) return;
    const pose = CAMERA_POSES[activePreset];
    goalPosRef.current.set(...pose.position);
    goalTargetRef.current.set(...pose.target);
    isAnimatingRef.current = true;
    invalidate();
  }, [activePreset, transitionNonce, invalidate]);

  useFrame((_, delta) => {
    if (!isVisible) return;
    const controls = controlsRef.current;
    if (!controls) return;

    if (isAnimatingRef.current) {
      const dt = Math.min(delta, 0.05);
      const cam = controls.object;
      const posFactor = 1 - Math.exp(-7.5 * dt);
      const targetFactor = 1 - Math.exp(-8.0 * dt);
      cam.position.lerp(goalPosRef.current, posFactor);
      controls.target.lerp(goalTargetRef.current, targetFactor);
      controls.update();

      if (
        cam.position.distanceTo(goalPosRef.current) < 0.02 &&
        controls.target.distanceTo(goalTargetRef.current) < 0.02
      ) {
        cam.position.copy(goalPosRef.current);
        controls.target.copy(goalTargetRef.current);
        controls.update();
        isAnimatingRef.current = false;
      } else {
        invalidate();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={isInteractive}
      enableRotate={isInteractive}
      target={[0, 0, 0]}
      enableZoom={false}
      enablePan={false}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.ROTATE,
      }}
      minPolarAngle={Math.PI / 3}
      maxPolarAngle={Math.PI / 1.85}
      enableDamping
      dampingFactor={0.08}
      autoRotate={false}
      onStart={() => {
        isAnimatingRef.current = false;
      }}
    />
  );
}

interface Stand3DViewerProps {
  selectedMode: StandModeId;
  onModeChange: (mode: StandModeId) => void;
}

export default function Stand3DViewer({
  selectedMode,
  onModeChange,
}: Stand3DViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [pointerInvalidateSignal, setPointerInvalidateSignal] = useState(0);
  const [activePreset, setActivePreset] = useState<StandViewPreset>("front");
  const [transitionNonce, setTransitionNonce] = useState(0);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const currentStand = useMemo(
    () =>
      FLAGSHIP_STANDS.find((s) => s.id === selectedMode) ?? FLAGSHIP_STANDS[0],
    [selectedMode]
  );

  useEffect(() => {
    if (!isInteractive) return;
    const handlePointerDownOutside = (event: PointerEvent) => {
      if (
        stageRef.current &&
        !stageRef.current.contains(event.target as Node)
      ) {
        setIsInteractive(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDownOutside);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
    };
  }, [isInteractive]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handlePresetClick = (preset: StandViewPreset) => {
    setActivePreset(preset);
    setTransitionNonce((n) => n + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerTargetRef.current = {
      x: THREE.MathUtils.clamp(nx, -1, 1),
      y: THREE.MathUtils.clamp(ny, -1, 1),
    };
    setPointerInvalidateSignal((n) => n + 1);
  };

  const handlePointerLeave = () => {
    if (isMobile) return;
    pointerTargetRef.current = { x: 0, y: 0 };
    setPointerInvalidateSignal((n) => n + 1);
  };

  const MOBILE_SHORT_LABELS: Record<StandModeId, string> = {
    "google-review": "Google Review",
    payment: "Payment Stand",
    dual: "Tapto Duo",
  };

  const fallbackUI = (
    <div className="relative mt-2 flex h-[250px] w-full flex-col items-center justify-center sm:h-[340px] md:mt-0 md:h-[460px] lg:h-[500px]">
      <img
        src={currentStand.cardImage}
        alt={`${currentStand.name} — 6×4 inch NFC & QR counter stand by Tapto Bengaluru`}
        className="relative z-10 h-52 w-auto object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] sm:h-64 md:h-80"
      />
    </div>
  );

  return (
    <div ref={containerRef} className="flex w-full flex-col items-center">
      {/* Studio Pedestal Stage Wrapper */}
      <div
        ref={stageRef}
        onClick={() => {
          if (!isInteractive) setIsInteractive(true);
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`relative mt-2 flex h-[380px] w-full max-w-[580px] items-center justify-center rounded-[28px] pt-2 pb-2 transition-shadow sm:h-[440px] md:mt-0 lg:h-[480px] ${
          isInteractive
            ? "bg-[#0066FF]/[0.02] ring-2 ring-[#0066FF]/35"
            : "cursor-pointer"
        }`}
      >
        {/* 3 Centered Translucent Concentric Circles Behind Stand */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-visible"
        >
          <div className="absolute h-[190px] w-[190px] rounded-full border border-[#0066FF]/[0.09] bg-gradient-to-b from-white/55 to-transparent sm:h-[240px] sm:w-[240px] md:h-[300px] md:w-[300px]" />
          <div className="absolute h-[245px] w-[245px] rounded-full border border-[#0066FF]/[0.09] bg-gradient-to-b from-white/55 to-transparent sm:h-[320px] sm:w-[320px] md:h-[410px] md:w-[410px]" />
          <div className="hidden rounded-full border border-[#0066FF]/[0.09] bg-gradient-to-b from-white/55 to-transparent md:block md:h-[500px] md:w-[500px] lg:h-[520px] lg:w-[520px]" />
        </div>

        {/* Elliptical 3D-Styled White Studio Pedestal Disc Beneath Stand Base */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 z-[5] h-[44px] w-[260px] -translate-x-1/2 rounded-[100%] border border-white bg-gradient-to-b from-[#FFFFFF] via-[#EEF3FA] to-[#D6E0EE] shadow-[0_24px_50px_-14px_rgba(7,19,36,0.18)] md:bottom-5 md:h-[68px] md:w-[440px] lg:h-[72px] lg:w-[460px]"
        />

        {/* Single Floating "NFC Tap & Scan" Pill on Right Side of Stand */}
        <div className="pointer-events-none absolute top-[38%] right-1 z-20 inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-[#071324] shadow-md md:top-[44%] md:right-6 md:gap-1.5 md:px-3.5 md:py-1.5 md:text-xs">
          <Zap className="h-3 w-3 fill-amber-400 text-amber-500 md:h-3.5 md:w-3.5" />
          <span>NFC Tap &amp; Scan</span>
        </div>

        {/* 3D Canvas */}
        <div
          className={`relative z-10 h-full w-full ${
            isInteractive
              ? "pointer-events-auto cursor-grab active:cursor-grabbing"
              : "pointer-events-none"
          }`}
        >
          <WebGLErrorBoundary fallback={fallbackUI}>
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0066FF]/25 border-t-[#0066FF]" />
                </div>
              }
            >
              <Canvas
                frameloop="demand"
                dpr={[1, 1.5]}
                camera={{
                  position: INITIAL_HERO_POSE.position,
                  fov: 36,
                  near: 0.1,
                  far: 50,
                }}
                gl={{
                  antialias: true,
                  alpha: true,
                  powerPreference: "high-performance",
                  toneMapping: THREE.NoToneMapping,
                  outputColorSpace: THREE.SRGBColorSpace,
                }}
                style={{
                  width: "100%",
                  height: "100%",
                  touchAction: isInteractive ? "none" : "pan-y",
                  pointerEvents: isInteractive ? "auto" : "none",
                }}
              >
                <ambientLight intensity={1.65} color="#ffffff" />
                <directionalLight
                  position={[4, 6, 6]}
                  intensity={1.8}
                  color="#ffffff"
                />
                <directionalLight
                  position={[-4, 3, 4]}
                  intensity={0.95}
                  color="#eef6ff"
                />
                <directionalLight
                  position={[0, 4, -5]}
                  intensity={1.1}
                  color="#ffffff"
                />

                <StandMesh
                  texturePath={currentStand.texturePath}
                  selectedMode={selectedMode}
                  pointerTargetRef={pointerTargetRef}
                  isMobile={isMobile}
                  isVisible={isVisible}
                  isInteractive={isInteractive}
                />

                <ContactShadows
                  position={[0, -1.34, 0]}
                  opacity={0.26}
                  scale={5.4}
                  blur={2.1}
                  far={3.5}
                  resolution={256}
                  frames={1}
                  color="#071324"
                />

                <DemandCameraRig
                  activePreset={activePreset}
                  transitionNonce={transitionNonce}
                  isVisible={isVisible}
                  isInteractive={isInteractive}
                  pointerInvalidateSignal={pointerInvalidateSignal}
                />
              </Canvas>
            </Suspense>
          </WebGLErrorBoundary>
        </div>

        {/* Click-to-Interact Corner Cue */}
        {isInteractive ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsInteractive(false);
            }}
            className="absolute right-2 bottom-2 z-20 cursor-pointer rounded-full border border-[#0066FF] bg-[#0066FF] px-3 py-1 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-[#0052CC] md:right-5 md:bottom-4"
          >
            Tap outside to scroll
          </button>
        ) : (
          <span className="pointer-events-none absolute right-2 bottom-2 z-20 rounded-full border border-slate-200/80 bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#071324] shadow-sm md:right-5 md:bottom-4">
            Tap to rotate 3D
          </span>
        )}
      </div>

      {/* Two Compact Switcher Pills Centered Below Pedestal */}
      <div className="relative z-20 mt-2 flex flex-col items-center gap-2">
        {/* Row 1: Google Review | Payment Stand | Tapto Duo */}
        <div className="grid w-full max-w-[390px] grid-cols-3 rounded-full border border-slate-200/80 bg-white/95 p-1 text-[11px] font-semibold shadow-md md:text-xs">
          {FLAGSHIP_STANDS.map((stand) => {
            const isSelected = stand.id === currentStand.id;
            return (
              <motion.button
                key={stand.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onModeChange(stand.id)}
                className={`relative flex min-h-[36px] cursor-pointer items-center justify-center truncate rounded-full px-3 py-1.5 transition-colors md:min-h-[40px] md:px-4 md:py-2 ${
                  isSelected
                    ? "text-[#0066FF]"
                    : "text-[#071324]/70 hover:text-[#071324]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="standModeActivePill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-slate-200/80 bg-white shadow-sm"
                  />
                )}
                <span className="relative z-10 truncate">
                  {MOBILE_SHORT_LABELS[stand.id]}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Row 2: Front | Side | Back */}
        <div className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/90 p-1 text-[11px] shadow-xs">
          {(
            [
              { id: "front", label: "Front" },
              { id: "side", label: "Side" },
              { id: "back", label: "Back" },
            ] as { id: StandViewPreset; label: string }[]
          ).map((preset) => {
            const active = activePreset === preset.id;
            return (
              <motion.button
                key={preset.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => handlePresetClick(preset.id)}
                className={`cursor-pointer rounded-full px-3 py-1 font-medium transition-all ${
                  active
                    ? "border border-slate-200/80 bg-white font-semibold text-[#071324] shadow-xs"
                    : "text-[#071324]/70 hover:text-[#071324]"
                }`}
              >
                {preset.label}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
