// HeroScene.tsx — React Three Fiber hero scene.
//
// Dithered rounded box (drei <RoundedBox>, plain-mesh fallback) with
// DitherMaterial; slow auto-rotation + slight pointer parallax via useFrame;
// both disabled when reducedMotion; paused when document.hidden; renderer
// disposed on unmount; DPR capped; WebGL guarded in onCreated (try/catch,
// context-lost preventDefault). WebGL-unavailable fallback is provided by the
// parent (error boundary / Suspense).

import { useCallback, useEffect, useRef } from "react";
import type { JSX } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { RootState } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { DitherMaterial } from "./DitherMaterial";

export type HeroSceneProps = {
  colors: string[];
  reducedMotion: boolean;
};

const BOX_SIZE = 1.4;
const BOX_ARGS: [number, number, number] = [BOX_SIZE, BOX_SIZE, BOX_SIZE];
const BOX_RADIUS = 0.28;
const BOX_SMOOTHNESS = 4;
const DPR_MIN = 1;
const DPR_MAX = 1.5;
const SPIN_SPEED = 0.2; // rad/s, slow auto-rotation
const PARALLAX = 0.12; // max parallax rotation, rad
const PARALLAX_DAMPING = 4; // exponential damping rate
const MAX_DELTA = 0.1; // clamp per-frame dt to avoid jumps

// drei exports RoundedBox in this version; keep a runtime + plain-mesh fallback.
const RoundedBoxImpl = typeof RoundedBox === "function" ? RoundedBox : null;

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function SceneContent({ colors, reducedMotion }: HeroSceneProps): JSX.Element {
  const spinRef = useRef<THREE.Group | null>(null);
  const parallaxRef = useRef<THREE.Group | null>(null);
  const pointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const { setFrameloop, invalidate } = useThree();

  // Track pointer on window: the canvas itself has pointerEvents "none".
  useEffect(() => {
    if (reducedMotion) return undefined;
    const onPointerMove = (event: PointerEvent): void => {
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      pointer.current.x = (event.clientX / width) * 2 - 1;
      pointer.current.y = (event.clientY / height) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [reducedMotion]);

  // Pause rendering while the document is hidden; restore on return.
  useEffect(() => {
    const sync = (): void => {
      if (document.visibilityState === "hidden") {
        setFrameloop("never");
      } else {
        setFrameloop(reducedMotion ? "demand" : "always");
        if (reducedMotion) invalidate();
      }
    };
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      document.removeEventListener("visibilitychange", sync);
    };
  }, [reducedMotion, setFrameloop, invalidate]);

  // In demand mode, render a fresh frame when inputs change.
  useEffect(() => {
    invalidate();
  }, [colors, reducedMotion, invalidate]);

  useFrame((_state: RootState, delta: number) => {
    if (reducedMotion) return;
    const spin = spinRef.current;
    const parallax = parallaxRef.current;
    if (spin === null || parallax === null) return;
    const dt = Math.min(Math.max(delta, 0), MAX_DELTA);
    spin.rotation.y += dt * SPIN_SPEED;
    parallax.rotation.x = damp(parallax.rotation.x, -pointer.current.y * PARALLAX, PARALLAX_DAMPING, dt);
    parallax.rotation.y = damp(parallax.rotation.y, pointer.current.x * PARALLAX, PARALLAX_DAMPING, dt);
  });

  const material = <DitherMaterial colors={colors} cell={2} strength={0.5} />;

  const box =
    RoundedBoxImpl !== null ? (
      <RoundedBoxImpl args={BOX_ARGS} radius={BOX_RADIUS} smoothness={BOX_SMOOTHNESS}>
        {material}
      </RoundedBoxImpl>
    ) : (
      <mesh>
        <boxGeometry args={BOX_ARGS} />
        {material}
      </mesh>
    );

  return (
    <group ref={spinRef}>
      <group ref={parallaxRef}>{box}</group>
    </group>
  );
}

export function HeroScene({ colors, reducedMotion }: HeroSceneProps): JSX.Element {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const removeContextLostListener = useRef<(() => void) | null>(null);

  const onCreated = useCallback((state: RootState): void => {
    try {
      const renderer = state.gl;
      rendererRef.current = renderer;

      // Cap device-pixel ratio (also set via dpr; enforce here).
      state.setDpr([DPR_MIN, DPR_MAX]);

      // Probe WebGL; a missing/lost context must not crash the tree.
      const canvas = renderer.domElement;
      const context = renderer.getContext();
      if (context === null || context.isContextLost()) {
        throw new Error("WebGL context unavailable");
      }

      // Keep the context: preventDefault on loss allows restoration.
      const handleContextLost = (event: Event): void => {
        event.preventDefault();
      };
      canvas.addEventListener("webglcontextlost", handleContextLost);
      removeContextLostListener.current = () => {
        canvas.removeEventListener("webglcontextlost", handleContextLost);
      };
    } catch {
      // WebGL unavailable / context lost: parent renders fallback.
    }
  }, []);

  // Remove listener + dispose renderer on unmount.
  useEffect(() => {
    return () => {
      removeContextLostListener.current?.();
      removeContextLostListener.current = null;
      try {
        rendererRef.current?.dispose();
      } catch {
        // disposal must never throw
      }
      rendererRef.current = null;
    };
  }, []);

  return (
    <Canvas
      aria-hidden="true"
      dpr={[DPR_MIN, DPR_MAX]}
      camera={{ position: [0, 0, 3], fov: 45 }}
      frameloop={reducedMotion ? "demand" : "always"}
      onCreated={onCreated}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} />
      <directionalLight position={[-4, -2, -3]} intensity={0.3} />
      <SceneContent colors={colors} reducedMotion={reducedMotion} />
    </Canvas>
  );
}

export default HeroScene;
