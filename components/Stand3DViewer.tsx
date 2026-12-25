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
import { ContactShadows, OrbitControls, useTexture } from "@react-three/drei";
import { motion } from "framer-motion";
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

// Initial crisp three-quarter front angle (~13°) keeping the full front artwork prominent and readable
const INITIAL_HERO_POSE: CameraPose = {
  position: [2.15, 3.3, 9.1],
  target: [0, 2.75, 0.05],
};

const CAMERA_POSES: Record<StandViewPreset, CameraPose> = {
  front: {
    position: [0.1, 3.35, 9.35],
    target: [0, 2.75, 0.1],
  },
  side: {
    position: [9.4, 3.0, 0.4],
    target: [0, 2.6, 0.05],
  },
  back: {
    position: [0.4, 3.2, -9.4],
    target: [0, 2.6, -0.1],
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
}

function StandMesh({
  texturePath,
  selectedMode,
  pointerTargetRef,
  isMobile,
  isVisible,
}: StandMeshProps) {
  const loadedTexture = useTexture(texturePath);
  const groupRef = useRef<THREE.Group | null>(null);
  const { invalidate } = useThree();
  const modeSpringRef = useRef({ yawOffset: 0, velocity: 0 });
  const prevModeRef = useRef<StandModeId>(selectedMode);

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

  const { geometry, frontAnchor, backAnchor, backFaceHeight } = useMemo(
    () => buildExactLStandGeometry(),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group || !isVisible) return;

    const dt = Math.min(delta, 0.05);
    let needsMoreFrames = false;

    // Subtle damped spring transition when switching stand models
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

    // Subtle idle float & mouse-tilt response on desktop (max ±4°)
    const targetTiltX = isMobile
      ? 0
      : -pointerTargetRef.current.y * MAX_POINTER_TILT_RAD;
    const targetTiltY = isMobile
      ? 0
      : pointerTargetRef.current.x * MAX_POINTER_TILT_RAD;

    const nextRotX = THREE.MathUtils.damp(group.rotation.x, targetTiltX, 6.5, dt);
    const nextRotY = THREE.MathUtils.damp(
      group.rotation.y,
      targetTiltY + spring.yawOffset,
      7.0,
      dt
    );

    if (
      Math.abs(nextRotX - targetTiltX) > 0.0005 ||
      Math.abs(nextRotY - (targetTiltY + spring.yawOffset)) > 0.0005
    ) {
      needsMoreFrames = true;
    }

    group.rotation.x = nextRotX;
    group.rotation.y = nextRotY;

    // Gentle floating breathing amplitude only when desktop/idle
    if (!isMobile) {
      const targetFloatY = Math.sin(state.clock.elapsedTime * 1.4) * 0.035;
      group.position.y = THREE.MathUtils.damp(group.position.y, targetFloatY, 5, dt);
    }

    if (needsMoreFrames) {
      invalidate();
    }
  });

  return (
    <group ref={groupRef}>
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
  );
}

interface DemandCameraRigProps {
  activePreset: StandViewPreset | null;
  transitionNonce: number;
  isVisible: boolean;
  idleSpin: boolean;
  isMobile: boolean;
  pointerInvalidateSignal: number;
  onUserInteractStart: () => void;
}

function DemandCameraRig({
  activePreset,
  transitionNonce,
  isVisible,
  idleSpin,
  isMobile,
  pointerInvalidateSignal,
  onUserInteractStart,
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

  useFrame((state, delta) => {
    if (!isVisible) return;
    const controls = controlsRef.current;
    if (!controls) return;

    const dt = Math.min(delta, 0.05);
    const cam = state.camera;

    if (isAnimatingRef.current) {
      // Smooth critically-damped spring interpolation for camera angle snaps
      const posFactor = 1 - Math.exp(-7.5 * dt);
      const targetFactor = 1 - Math.exp(-8.0 * dt);
      cam.position.lerp(goalPosRef.current, posFactor);
      controls.target.lerp(goalTargetRef.current, targetFactor);
      controls.update();

      if (
        cam.position.distanceTo(goalPosRef.current) < 0.03 &&
        controls.target.distanceTo(goalTargetRef.current) < 0.02
      ) {
        cam.position.copy(goalPosRef.current);
        controls.target.copy(goalTargetRef.current);
        controls.update();
        isAnimatingRef.current = false;
      } else {
        invalidate();
      }
      return;
    }

    if (idleSpin) {
      controls.update();
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={INITIAL_HERO_POSE.target}
      enableZoom={!isMobile}
      enablePan={false}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_ROTATE,
      }}
      minDistance={6.8}
      maxDistance={15.5}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 + 0.06}
      enableDamping
      dampingFactor={0.08}
      autoRotate={idleSpin && isVisible}
      autoRotateSpeed={0.9}
      onStart={() => {
        isAnimatingRef.current = false;
        onUserInteractStart();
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
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [pointerInvalidateSignal, setPointerInvalidateSignal] = useState(0);
  const [activePreset, setActivePreset] = useState<StandViewPreset | null>(
    null
  );
  const [transitionNonce, setTransitionNonce] = useState(0);
  const [idleSpin, setIdleSpin] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  const currentStand = useMemo(
    () =>
      FLAGSHIP_STANDS.find((s) => s.id === selectedMode) ?? FLAGSHIP_STANDS[0],
    [selectedMode]
  );

  // Detect mobile viewport for touch-scroll safety
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Pause frameloop invalidations completely when scrolled out of viewport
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
    setIdleSpin(false);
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
    <div className="relative flex h-[340px] w-full flex-col items-center justify-center sm:h-[450px] md:h-[520px]">
      <img
        src={currentStand.cardImage}
        alt={`${currentStand.name} — 6×4 inch NFC & QR counter stand by Tapto Bengaluru`}
        className="relative z-10 h-64 w-auto object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] sm:h-80"
      />
    </div>
  );

  return (
    <div ref={containerRef} className="flex w-full flex-col items-center">
      {/* 3D Canvas Viewport with Concentric NFC Pulse Rings Behind */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative flex h-[340px] w-full max-w-[580px] items-center justify-center sm:h-[450px] md:h-[520px]"
      >
        {/* 3 Concentric Expanding NFC Pulse Rings behind the 3D stand */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          <span
            className="tapto-pulse-ring absolute h-44 w-44 rounded-full border-2 border-[#0066FF]/15 sm:h-72 sm:w-72"
            style={{ animationDelay: "0s" }}
          />
          <span
            className="tapto-pulse-ring absolute h-44 w-44 rounded-full border-2 border-[#0066FF]/15 sm:h-72 sm:w-72"
            style={{ animationDelay: "1.2s" }}
          />
          <span
            className="tapto-pulse-ring absolute h-44 w-44 rounded-full border-2 border-[#0066FF]/15 sm:h-72 sm:w-72"
            style={{ animationDelay: "2.4s" }}
          />
        </div>

        <div className="relative z-10 h-full w-full">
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
                  fov: 38,
                  near: 0.1,
                  far: 50,
                }}
                gl={{
                  antialias: true,
                  alpha: true,
                  toneMapping: THREE.NoToneMapping,
                  outputColorSpace: THREE.SRGBColorSpace,
                }}
                style={{ touchAction: isMobile ? "pan-y" : "none" }}
              >
                <ambientLight intensity={1.6} color="#ffffff" />
                <directionalLight
                  position={[4, 6, 6]}
                  intensity={1.8}
                  color="#ffffff"
                />
                <directionalLight
                  position={[-4, 3, 4]}
                  intensity={0.9}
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
                />

                <ContactShadows
                  position={[0, 0.002, 0]}
                  opacity={0.28}
                  scale={12}
                  blur={2.2}
                  far={7}
                  resolution={256}
                  frames={1}
                  color="#071324"
                />

                <DemandCameraRig
                  activePreset={activePreset}
                  transitionNonce={transitionNonce}
                  isVisible={isVisible}
                  idleSpin={idleSpin}
                  isMobile={isMobile}
                  pointerInvalidateSignal={pointerInvalidateSignal}
                  onUserInteractStart={() => setIdleSpin(false)}
                />
              </Canvas>
            </Suspense>
          </WebGLErrorBoundary>
        </div>
      </div>

      {/* Controls Anchored at Bottom-Center of 3D Stage */}
      <div className="relative z-20 mt-3 flex w-full flex-col items-center pb-1">
        {/* Compact Floating White Stand Switcher Pill */}
        <div className="grid w-full max-w-[390px] grid-cols-3 rounded-full border border-slate-200/90 bg-white p-1 text-[11px] font-semibold shadow-[0_12px_30px_-10px_rgba(7,19,36,0.12)] sm:text-xs">
          {FLAGSHIP_STANDS.map((stand) => {
            const isSelected = stand.id === currentStand.id;
            return (
              <motion.button
                key={stand.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => onModeChange(stand.id)}
                className={`relative flex min-h-[36px] cursor-pointer items-center justify-center truncate rounded-full px-2 py-1.5 transition-colors sm:min-h-[38px] sm:px-3 ${
                  isSelected
                    ? "text-white"
                    : "text-[#071324]/75 hover:text-[#071324]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="standModeActivePill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#0066FF]"
                  />
                )}
                <span className="relative z-10 truncate">
                  {MOBILE_SHORT_LABELS[stand.id]}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Subtle Camera Angle Pills Directly Underneath */}
        <div className="mt-2.5 flex justify-center gap-2 text-[11px]">
          {(
            [
              { id: "front", label: "Front" },
              { id: "side", label: "Side" },
              { id: "back", label: "Back" },
            ] as { id: StandViewPreset; label: string }[]
          ).map((preset) => {
            const active = activePreset === preset.id && !idleSpin;
            return (
              <motion.button
                key={preset.id}
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => handlePresetClick(preset.id)}
                className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  active
                    ? "border-[#071324] bg-[#071324] text-white"
                    : "border-slate-200/90 bg-white text-[#071324]/70 hover:border-slate-300 hover:text-[#071324]"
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
