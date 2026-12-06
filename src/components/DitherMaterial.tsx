// DitherMaterial.tsx — React Three Fiber wrapper around THREE.ShaderMaterial.
// Ordered Bayer 4x4 dither + palette quantization (see shaders/dither.vert/.frag).
// Palette hex colors -> THREE.Color vec3; uColors padded to vec3[4]; uniforms
// updated on prop change. Attaches as attach="material".
// Shader strings imported via Vite "?raw". TypeScript strict-clean.

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import "@react-three/fiber";
import vertexShader from "../shaders/dither.vert?raw";
import fragmentShader from "../shaders/dither.frag?raw";

/** Uniform palette size declared in the shader (uColors is vec3[4]). */
export const MAX_DITHER_COLORS = 4;

export type DitherMaterialProps = {
  /** Palette hex colors (e.g. "#C2553A"). Clamped to 4; padded; at least one. */
  colors: string[];
  /** Ordered-dither cell size in pixels. Default 1. */
  cell?: number;
  /** Ordered-dither strength. Default 1. */
  strength?: number;
};

function toColor(hex: string): THREE.Color {
  return new THREE.Color(hex);
}

/**
 * Convert palette hex strings to THREE.Color vec3 entries, clamp to
 * MAX_DITHER_COLORS, pad to exactly MAX_DITHER_COLORS (repeat last; black if
 * empty). Inactive entries are ignored by uColorCount in the shader.
 */
function buildPaddedColors(colors: readonly string[]): THREE.Color[] {
  const source = colors.slice(0, MAX_DITHER_COLORS).map(toColor);
  const safe = source.length > 0 ? source : [new THREE.Color(0x000000)];

  const padded: THREE.Color[] = [];
  for (let i = 0; i < MAX_DITHER_COLORS; i++) {
    const color = safe[i] ?? safe[safe.length - 1] ?? safe[0];
    padded.push(color.clone());
  }
  return padded;
}

/** Number of active palette colors, clamped to [1, MAX_DITHER_COLORS]. */
function colorCountOf(colors: readonly string[]): number {
  return Math.min(Math.max(colors.length, 1), MAX_DITHER_COLORS);
}

export function DitherMaterial({ colors, cell = 1, strength = 1 }: DitherMaterialProps) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const paddedColors = useMemo(() => buildPaddedColors(colors), [colors]);
  const colorCount = colorCountOf(colors);
  const safeCell = Number.isFinite(cell) && cell > 0 ? cell : 1;
  const safeStrength = Number.isFinite(strength) ? strength : 1;

  // Create uniforms once; values are synced on prop change below. 
  const uniforms = useMemo<THREE.ShaderMaterial["uniforms"]>(
    () => ({
      uColors: new THREE.Uniform<THREE.Color[]>(buildPaddedColors([])),
      uColorCount: new THREE.Uniform<number>(1),
      uCell: new THREE.Uniform<number>(1),
      uStrength: new THREE.Uniform<number>(1),
    }),
    [],
  );

  // Update uniforms on prop change. 
  useEffect(() => {
    const material = materialRef.current;
    if (material === null) return;

    const materialUniforms = material.uniforms;
    materialUniforms.uColors.value = paddedColors;
    materialUniforms.uColorCount.value = colorCount;
    materialUniforms.uCell.value = safeCell;
    materialUniforms.uStrength.value = safeStrength;
    material.uniformsNeedUpdate = true;
  }, [paddedColors, colorCount, safeCell, safeStrength]);

  return (
    <shaderMaterial
      ref={materialRef}
      attach="material"
      vertexShader={vertexShader}
      fragmentShader={fragmentShader}
      uniforms={uniforms}
    />
  );
}

export default DitherMaterial;
