// Hero.tsx — hero section with lazy-loaded 3D scene.
// Accessible structure: section aria-labelledby, h1 id, Suspense fallback,
// SceneBoundary error boundary rendering fallback if the canvas throws
// (e.g. WebGL unavailable). No invented content.

import { Component, lazy, Suspense } from "react";
import type { JSX, ReactNode } from "react";
import { usePrefersReducedMotion } from "../usePrefersReducedMotion";

export type HeroProps = {
  brand: string;
  tagline: string;
  colors: string[];
};

const LazyHeroScene = lazy(() => import("./HeroScene"));

type SceneBoundaryProps = {
  fallback: ReactNode;
  children: ReactNode;
};

type SceneBoundaryState = {
  hasError: boolean;
};

/** Tiny error boundary: render fallback if the scene (e.g. canvas) throws. */
export class SceneBoundary extends Component<SceneBoundaryProps, SceneBoundaryState> {
  override state: SceneBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneBoundaryState {
    return { hasError: true };
  }

  override render(): ReactNode {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function Hero({ brand, tagline, colors }: HeroProps): JSX.Element {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <section id="hero" aria-labelledby="hero-title" className="hero">
      <div className="container hero-inner">
        <div className="hero-copy">
          <h1 id="hero-title">{brand}</h1>
          <p className="tagline">{tagline}</p>
          <a className="btn" href="#contact">
            Start a project
          </a>
        </div>
        <div className="hero-scene" aria-hidden="true">
          <Suspense fallback={<div className="scene-fallback" aria-hidden="true" />}>
            <SceneBoundary fallback={<div className="scene-fallback" aria-hidden="true" />}>
              <LazyHeroScene colors={colors} reducedMotion={reducedMotion} />
            </SceneBoundary>
          </Suspense>
        </div>
      </div>
    </section>
  );
}

export default Hero;
