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
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  FLAGSHIP_STANDS,
  StandModeId,
  StandViewPreset,
} from "@/lib/tapto-data";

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

interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

// Initial sleek 18° three-quarter perspective showing thickness, bevel & L-foot
const INITIAL_HERO_POSE: CameraPose = {
  position: [3.35, 3.6, 10.2],
  target: [0, 2.65, 0.05],
};

const CAMERA_POSES: Record<StandViewPreset, CameraPose> = {
  front: {
    position: [0.15, 3.45, 10.7],
    target: [0, 2.7, 0.1],
  },
  side: {
    position: [10.4, 3.0, 0.4],
    target: [0, 2.55, 0.05],
  },
  back: {
    position: [0.4, 3.3, -10.4],
    target: [0, 2.55, -0.1],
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

function StandMesh({ texturePath }: { texturePath: string }) {
  const loadedTexture = useTexture(texturePath);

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

  const { geometry, frontAnchor, backAnchor, backFaceHeight } = useMemo(
    () => buildExactLStandGeometry(),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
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
  );
}

interface DemandCameraRigProps {
  activePreset: StandViewPreset | null;
  transitionNonce: number;
  isVisible: boolean;
  idleSpin: boolean;
  isMobile: boolean;
  onUserInteractStart: () => void;
}

function DemandCameraRig({
  activePreset,
  transitionNonce,
  isVisible,
  idleSpin,
  isMobile,
  onUserInteractStart,
}: DemandCameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera, invalidate } = useThree();
  const isAnimatingRef = useRef(false);
  const goalPosRef = useRef(new THREE.Vector3(...INITIAL_HERO_POSE.position));
  const goalTargetRef = useRef(new THREE.Vector3(...INITIAL_HERO_POSE.target));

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
      const step = Math.min(1, delta * 5.8);
      camera.position.lerp(goalPosRef.current, step);
      controls.target.lerp(goalTargetRef.current, step);
      controls.update();

      if (
        camera.position.distanceTo(goalPosRef.current) < 0.04 &&
        controls.target.distanceTo(goalTargetRef.current) < 0.03
      ) {
        camera.position.copy(goalPosRef.current);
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
  const [activePreset, setActivePreset] = useState<StandViewPreset | null>(
    null
  );
  const [transitionNonce, setTransitionNonce] = useState(0);
  const [idleSpin, setIdleSpin] = useState(true);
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

  const MOBILE_SHORT_LABELS: Record<StandModeId, string> = {
    "google-review": "Google Review",
    payment: "Payment Stand",
    dual: "Tapto Duo",
  };

  const fallbackUI = (
    <div className="relative flex h-[290px] w-full flex-col items-center justify-center sm:h-[420px] md:h-[480px]">
      <img
        src={currentStand.cardImage}
        alt={currentStand.name}
        className="relative z-10 h-60 w-auto object-contain drop-shadow-[0_18px_28px_rgba(7,19,36,0.10)] sm:h-72"
      />
    </div>
  );

  return (
    <div ref={containerRef} className="flex w-full flex-col items-center">
      {/* 3D Canvas Viewport with Centered TAPTO Watermark & Concentric NFC Pulse Rings Behind */}
      <div className="relative flex h-[290px] w-full max-w-[560px] items-center justify-center sm:h-[420px] md:h-[480px]">
        {/* Oversized Geometric Watermark Anchored Strictly Behind 3D Stand */}
        <span
          aria-hidden="true"
          style={{
            fontFamily:
              '"Syne", "Outfit", "Plus Jakarta Sans", "Montserrat", system-ui, sans-serif',
          }}
          className="pointer-events-none absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none text-[76px] leading-none font-extrabold tracking-[-0.04em] text-white/75 sm:text-[135px] md:text-[175px]"
        >
          TAPTO
        </span>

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

                <StandMesh texturePath={currentStand.texturePath} />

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
                  onUserInteractStart={() => setIdleSpin(false)}
                />
              </Canvas>
            </Suspense>
          </WebGLErrorBoundary>
        </div>
      </div>

      {/* Controls Row Below Stand: Single-Row Segmented Switcher + Camera Angles */}
      <div className="relative z-20 mt-1 flex w-full flex-col items-center pb-1">
        {/* Single-Row Segmented Pill Bar */}
        <div className="grid w-full max-w-[440px] grid-cols-3 rounded-full border border-slate-200/80 bg-white p-1 text-[11px] font-semibold shadow-sm sm:text-sm">
          {FLAGSHIP_STANDS.map((stand) => {
            const isSelected = stand.id === currentStand.id;
            return (
              <button
                key={stand.id}
                type="button"
                onClick={() => onModeChange(stand.id)}
                className={`flex min-h-[38px] cursor-pointer items-center justify-center truncate rounded-full px-2 py-1.5 transition-colors sm:min-h-[42px] sm:px-3 ${
                  isSelected
                    ? "bg-[#0066FF] text-white"
                    : "text-[#071324]/75 hover:text-[#071324]"
                }`}
              >
                <span className="truncate">
                  {MOBILE_SHORT_LABELS[stand.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* 3 Compact Angle Pills in Single Row */}
        <div className="mt-2.5 flex justify-center gap-2 text-xs">
          {(
            [
              { id: "front", label: "Front" },
              { id: "side", label: "Side" },
              { id: "back", label: "Back" },
            ] as { id: StandViewPreset; label: string }[]
          ).map((preset) => {
            const active = activePreset === preset.id && !idleSpin;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetClick(preset.id)}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#071324] bg-[#071324] text-white"
                    : "border-[#E2E8F0] bg-white text-[#071324]/75 hover:border-[#CBD5E1] hover:text-[#071324]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
