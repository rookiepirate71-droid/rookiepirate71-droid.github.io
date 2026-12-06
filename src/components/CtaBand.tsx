// CtaBand.tsx — CTA band on frosted glass.
// Rendered output is exactly the required <section>; the scoped glassmorphism
// stylesheet is injected into <head> (no global stylesheet changes).
// No invented claims: fixed copy only.

import { useInsertionEffect } from "react";

const STYLE_ID = "cta-band-glass";

const glassCss = `
.cta-band .glass {
  background: color-mix(in srgb, var(--bg) 55%, transparent);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  backdrop-filter: blur(14px) saturate(140%);
  border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent);
  border-radius: 14px;
  box-shadow: 0 8px 32px color-mix(in srgb, var(--ink) 12%, transparent);
}
`;

export function CtaBand() {
  useInsertionEffect(() => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = glassCss;
    document.head.appendChild(style);
    return () => {
      style.remove();
    };
  }, []);

  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <div className="container glass">
        <h2 id="cta-title">Start on a concept</h2>
        <p>Fictional demo. No real signup.</p>
        <a className="btn" href="#contact">
          Talk to us
        </a>
      </div>
    </section>
  );
}

export default CtaBand;
