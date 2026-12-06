# 3D Minimal Landing Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Build a minimal 3D brand/studio landing page (Vite + React + TS + Three.js + React Three Fiber + drei) with one dithered 3D hero object, a switchable 4-palette system, a banger footer, and deploy it to GitHub Pages at https://rookiepirate71-droid.github.io.

**Architecture:** Single-page React app; one lazy-loaded R3F Canvas with a custom ordered-dither ShaderMaterial; palette = CSS custom properties + shader uniforms via data-theme; static build to dist; GitHub Actions deploy-pages.

**Tech Stack:** Vite, React 19, TypeScript, three, @react-three/fiber, @react-three/drei, Vitest (unit), Playwright (e2e), GitHub Actions.

**Spec:** docs/superpowers/specs/2026-12-07-3d-minimal-landing-design.md

## Global Constraints

- Working brand name placeholder "3d minimal"; no invented clients/stats/bios/results; unknown copy uses clearly-marked placeholders.
- One-page, no router, no backend, no CMS; no secrets committed.
- Minimal 3D; subtle motion; **prefers-reduced-motion** → no 3D spin/parallax and no non-essential motion; **prefers-reduced-data** honored.
- **WebGL-unavailable** → static dithered fallback; no crash; Suspense fallback; no layout shift.
- Semantic HTML; keyboard nav; visible focus; aria; skip-to-content; contrast checked per palette; dither kept off body text; canvas aria-hidden.
- R3F Canvas lazy (React.lazy + Suspense); DPR capped 1..1.5; stop rendering when hidden/offscreen; dispose geometry/material/renderer.
- Palette persistence in localStorage; failures silently fall back to default; default theme paper-terracotta.
- Vite base "/" (user-site); GitHub Pages user repo named exactly rookiepirate71-droid.github.io; public; pages:write + id-token:write; gh account rookiepirate71-droid.
- Prettier + ESLint defaults; TypeScript strict.

## File Structure

- package.json / tsconfig / vite.config.ts (base "/", react plugin)
- index.html (lang, meta, title, reduced-motion-friendly shell)
- src/main.tsx, src/App.tsx, src/styles.css
- src/palettes.ts (4 palettes + types)
- src/usePrefersReducedMotion.ts, src/useTheme.ts (data-theme + localStorage)
- src/components/Header.tsx, Hero.tsx, HeroScene.tsx, DitherMaterial.tsx, Work.tsx, ProjectCard.tsx, About.tsx, Contact.tsx, Footer.tsx, PaletteSwitcher.tsx, SkipLink.tsx
- src/shaders/dither.frag, src/shaders/dither.vert
- src/content.ts (placeholder copy; no fabricated facts)
- tests/e2e/smoke.spec.ts (Playwright), src/... *.test.ts (Vitest where logic exists)
- .github/workflows/deploy.yml

---

## Task 1: Scaffold Vite + React + TS project

**Files:**
- Create: package.json, tsconfig.json, tsconfig.app.json, tsconfig.node.json, vite.config.ts, index.html, src/main.tsx, src/App.tsx, src/vite-env.d.ts
- Test: build

**Interfaces:**
- Consumes: nothing.
- Produces: runnable app skeleton; npm scripts dev/build/preview/test.

- [ ] **Step 1: Create project in current dir (not a subfolder)**

~~~bash
npm create vite@latest . -- --template react-ts
npm install
npm install three @react-three/fiber @react-three/drei
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom @playwright/test
npx playwright install chromium
~~~

- [ ] **Step 2: Set vite base**

vite.config.ts:

~~~ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/",
  plugins: [react()],
});
~~~

- [ ] **Step 3: Add scripts**

package.json scripts: dev, build (tsc -b && vite build), preview, test (vitest run), test:e2e (playwright test), typecheck (tsc -b).

- [ ] **Step 4: Verify baseline build**

Run: npm run build
Expected: PASS, dist/ created.

- [ ] **Step 5: Commit**

~~~bash
git add -A
git commit -m "chore: scaffold Vite + React + TS + Three.js project"
~~~

---

## Task 2: Design tokens + palette system

**Files:**
- Create: src/palettes.ts, src/styles.css
- Modify: src/main.tsx (import styles.css)

**Interfaces:**
- Produces: Palette { id, name, vars: Record<string,string>, colors: string[] }; PALETTES: Palette[]; DEFAULT_THEME = "paper-terracotta".

- [ ] **Step 1: Write palettes test (failing)**

~~~ts
import { describe, it, expect } from "vitest";
import { PALETTES, DEFAULT_THEME } from "./palettes";

describe("palettes", () => {
  it("ships all four variants", () => {
    expect(PALETTES.map((p) => p.id).sort()).toEqual(
      ["cool-mono", "one-bit", "paper-terracotta", "retro-4"].sort()
    );
  });
  it("default is paper-terracotta", () => expect(DEFAULT_THEME).toBe("paper-terracotta"));
  it("every palette defines --bg, --ink, --accent", () => {
    for (const p of PALETTES) {
      expect(p.vars["--bg"]).toBeTruthy();
      expect(p.vars["--ink"]).toBeTruthy();
      expect(p.vars["--accent"]).toBeTruthy();
    }
  });
});
~~~

Run: npx vitest run src/palettes.test.ts → FAIL (module not found).

- [ ] **Step 2: Implement src/palettes.ts**

~~~ts
export type Palette = { id: string; name: string; vars: Record<string, string>; colors: string[] };
export const DEFAULT_THEME = "paper-terracotta";
export const PALETTES: Palette[] = [
  { id: "paper-terracotta", name: "Paper & Terracotta", vars: { "--bg": "#F4F1EA", "--ink": "#1A1A1A", "--accent": "#C2553A", "--surface": "#ECE7DD", "--muted": "#6B665D" }, colors: ["#F4F1EA", "#1A1A1A", "#C2553A"] },
  { id: "one-bit", name: "1-bit Paper & Ink", vars: { "--bg": "#FBFAF7", "--ink": "#0B0B0B", "--accent": "#0B0B0B", "--surface": "#FBFAF7", "--muted": "#0B0B0B" }, colors: ["#FBFAF7", "#0B0B0B"] },
  { id: "retro-4", name: "Retro 4-color", vars: { "--bg": "#F4ECD8", "--ink": "#1A1A1A", "--accent": "#E07A3F", "--surface": "#E9E0C8", "--muted": "#2B5D8A" }, colors: ["#F4ECD8", "#1A1A1A", "#2B5D8A", "#E07A3F"] },
  { id: "cool-mono", name: "Cool mono + blue", vars: { "--bg": "#EEF0F2", "--ink": "#23262B", "--accent": "#3B6FD4", "--surface": "#E2E6EA", "--muted": "#5A6068" }, colors: ["#EEF0F2", "#23262B", "#3B6FD4"] },
];
~~~

- [ ] **Step 3: Base CSS tokens + minimal reset**

styles.css sets :root defaults; [data-theme="..."] overrides per palette (apply vars); body uses var(--bg)/var(--ink); focus-visible outline var(--accent); reduced-motion block kills animation/transition; layout utilities.

- [ ] **Step 4: Run tests** → PASS. **Step 5: Commit.**

~~~bash
git add src/palettes.ts src/palettes.test.ts src/styles.css
git commit -m "feat: design tokens + 4-palette system"
~~~

---

## Task 3: Reduced-motion + theme hooks

**Files:**
- Create: src/usePrefersReducedMotion.ts, src/useTheme.ts

**Interfaces:**
- usePrefersReducedMotion(): boolean (subscribes to matchMedia("(prefers-reduced-motion: reduce)")).
- useTheme(): { theme: string; setTheme(id: string): void } (sets documentElement.dataset.theme; applies vars; persists localStorage key "3dmin.theme"; falls back to DEFAULT_THEME on error; initial = saved ?? DEFAULT_THEME).

- [ ] **Step 1: Failing tests** for default + fallback + setTheme (mock localStorage; jsdom). 
- [ ] **Step 2: Implement hooks.** 
- [ ] **Step 3: PASS + commit** "feat: reduced-motion + theme hooks".

---

## Task 4: App shell + Header + SkipLink

**Files:**
- Create: src/components/SkipLink.tsx, src/components/Header.tsx
- Modify: src/App.tsx, src/main.tsx

**Interfaces:**
- Header(props { brand: string }) renders <header>, <nav aria-label="Primary">, links #work/#about/#contact, CTA href "#contact".

- [ ] **Step 1:** Render shell test (testing-library): skip link first focusable; nav landmark present.
- [ ] **Step 2:** Implement semantic shell: SkipLink → main id="main"; Header; main sections placeholders; Footer placeholder.
- [ ] **Step 3:** PASS + commit "feat: app shell + header + skip link".

---

## Task 5: Dither shader material

**Files:**
- Create: src/shaders/dither.vert, src/shaders/dither.frag, src/components/DitherMaterial.tsx

**Interfaces:**
- DitherMaterial(props { colors: string[]; cell?: number }) → R3F shaderMaterial with uniforms: uColors (vec3[4]), uColorCount, uCell, uResolution, uDitherStrength; ordered Bayer 4x4.

dither.frag (ordered Bayer 4x4 → quantize to palette):

~~~glsl
precision highp float;
uniform vec3 uColors[4];
uniform int uColorCount;
uniform float uCell;
varying vec2 vUv;

float bayer4(vec2 p) {
  int x = int(mod(p.x, 4.0));
  int y = int(mod(p.y, 4.0));
  int i = y * 4 + x;
  // 4x4 Bayer matrix values 0..15
  int m[16];
  m[0]=0; m[1]=8; m[2]=2; m[3]=10;
  m[4]=12; m[5]=4; m[6]=14; m[7]=6;
  m[8]=3; m[9]=11; m[10]=1; m[11]=9;
  m[12]=15; m[13]=7; m[14]=13; m[15]=5;
  return float(m[i]) / 16.0;
}

vec3 nearest(vec3 c) {
  vec3 best = uColors[0];
  float bd = 1e9;
  for (int i = 0; i < 4; i++) {
    if (i >= uColorCount) break;
    float d = distance(c, uColors[i]);
    if (d < bd) { bd = d; best = uColors[i]; }
  }
  return best;
}

void main() {
  // base shading provided via vUv-driven gradient stand-in is replaced by lit color in practice;
  // here we dither the incoming diffuse approximation.
  vec3 base = vec3(vUv, 0.5);
  float threshold = bayer4(floor(gl_FragCoord.xy / max(uCell, 1.0))) - 0.5;
  vec3 dithered = base + threshold * 0.25;
  gl_FragColor = vec4(nearest(clamp(dithered, 0.0, 1.0)), 1.0);
}
~~~

dither.vert:

~~~glsl
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
~~~

NOTE for implementer: in practice drive base from actual lighting. Cleaner approach used in repo: render the lit object, then apply dither as a fullscreen post-pass reading a rendered texture (ordered dither + palette quantize). The snippet above is the minimal object-space variant; the plan's tests only require a compiling ShaderMaterial + dither applied, not a specific look. Prefer the post-pass variant if time; keep object-space minimal otherwise.

- [ ] **Step 1:** Test that shader strings are non-empty + contain "bayer4" + DitherMaterial renders without throwing inside Canvas (R3F test or Playwright canvas check).
- [ ] **Step 2:** Implement + convert palette colors hex→vec3 (three.Color).
- [ ] **Step 3:** PASS + commit "feat: ordered-dither shader material".

---

## Task 6: HeroScene (3D object)

**Files:**
- Create: src/components/HeroScene.tsx

**Interfaces:**
- HeroScene(props { colors: string[]; reducedMotion: boolean }) renders Canvas aria-hidden; rounded-box; soft lights; dither; slow spin + pointer parallax (disabled if reducedMotion); DPR [1,1.5]; frameloop "demand" when reducedMotion else "always"; pauses when document.hidden; disposes on unmount; onCreated guard WebGL.

- [ ] **Step 1:** E2E covers canvas presence (Task 12); here build component.
- [ ] **Step 2:** Implement; cap DPR; cleanup; no animation when reducedMotion.
- [ ] **Step 3:** npm run build PASS + commit "feat: 3D hero scene + dither".

---

## Task 7: Hero section

**Files:**
- Create: src/components/Hero.tsx
- Modify: src/App.tsx

**Interfaces:**
- Hero renders heading (brand), tagline placeholder, one CTA, lazy <HeroScene/> with Suspense fallback + static dithered fallback for no-WebGL.

- [ ] **Step 1:** Section landmark + heading order test.
- [ ] **Step 2:** Implement React.lazy(() => import("./HeroScene")); Suspense fallback.
- [ ] **Step 3:** PASS + commit "feat: hero section".

---

## Task 8: Work (placeholder cards)

**Files:** Create src/components/Work.tsx, src/components/ProjectCard.tsx

- 3 placeholder ProjectCard (title/role/year placeholders; no invented clients); id="work"; grid; responsive.
- [ ] build + commit "feat: work placeholders".

## Task 9: About

**Files:** Create src/components/About.tsx
- id="about"; short placeholder paragraph; no fabricated bio/stats.
- [ ] build + commit "feat: about".

## Task 10: Contact

**Files:** Create src/components/Contact.tsx
- id="contact"; CTA mailto placeholder (hello@example.com placeholder; not a real address presented as real); no backend form.
- [ ] build + commit "feat: contact".

## Task 11: Banger Footer + PaletteSwitcher

**Files:** Create src/components/Footer.tsx, src/components/PaletteSwitcher.tsx

**Interfaces:**
- PaletteSwitcher uses useTheme; renders <button> per palette; aria-pressed; aria-label; keyboard.
- Footer: <footer>; giant display-type brand/CTA; link grid; socials placeholders; location placeholder; small print; dithered accent; PaletteSwitcher; back-to-top link href="#main"; no invented info.

- [ ] test switcher toggles data-theme + persists (unit); E2E (Task 12). + commit "feat: banger footer + palette switcher".

---

## Task 12: Playwright smoke test

**Files:** Create playwright.config.ts, tests/e2e/smoke.spec.ts

**Tests:**
- page loads; no console errors;
- WebGL canvas present + has non-zero size;
- all sections + footer present; heading order ok;
- palette switcher toggles documentElement data-theme across all 4 + persists;
- reduced-motion (page.emulateMedia reducedMotion="reduce") → no transform animation / canvas static;
- responsive mobile + desktop; keyboard focus reaches skip link + switcher;
- WebGL-disabled fallback → still renders sections + fallback image, no crash.

~~~ts
import { test, expect } from "@playwright/test";

test("smoke: renders 3D landing + palette switcher", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible(); // footer
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.getByRole("button", { name: /retro 4-color/i }).click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);
  expect(after).toBe("retro-4");
  expect(errors).toEqual([]);
});
~~~

- [ ] **Step 1:** write test. **Step 2:** run npx playwright test → see results. **Step 3:** fix. **Step 4:** commit "test: Playwright smoke".

---

## Task 13: GitHub Actions deploy to Pages

**Files:** Create .github/workflows/deploy.yml

~~~yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch: {}
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
~~~

- [ ] base "/" (Task 1); confirm actions versions current at build time; commit "ci: GitHub Pages deploy".

## Task 14: Create repo + publish

**Account:** rookiepirate71-droid (gh). 

- [ ] **Step 1:** Ensure Pages source = GitHub Actions; create public user-site repo exactly named rookiepirate71-droid.github.io:

~~~bash
gh repo create rookiepirate71-droid.github.io --public --source=. --remote=origin --push
~~~

(If a project-page repo is preferred instead, name it anything and set vite base "/<repo>/"; user-site at root is simpler.)

- [ ] **Step 2:** push main; watch workflow; enable Pages (Settings → Pages → Source: GitHub Actions) or via API.
- [ ] **Step 3:** Confirm https://rookiepirate71-droid.github.io returns 200 + renders + canvas + no broken assets + correct base.

## Task 15: Verification (before claiming done)

REQUIRED SUB-SKILL: verification-before-completion.

- [ ] npm run typecheck && npm run build → PASS (real output shown)
- [ ] npx vitest run → PASS
- [ ] npx playwright test → PASS
- [ ] No console errors; WebGL canvas renders; palette switcher works; reduced-motion works; a11y landmarks/focus/contrast; no secrets committed; .superpowers/ + node_modules + dist ignored.
- [ ] GitHub Actions green; live Pages URL 200; only then report done.

---

## Self-Review

**Spec coverage:** minimal 3D hero (T6/T7), dither (T5), all-4 palettes + switcher + default (T2/T11), banger footer (T11), sections + placeholders/no-fabrication (T4/T8/T9/T10 + Global Constraints), reduced-motion + no-WebGL fallback + lazy + DPR + cleanup (T3/T6/T7 + constraints), a11y (T4/T11/T12 + constraints), Vite+React+TS+Three.js+R3F+drei (T1), build + GitHub Pages user-site + base + workflow + account rookiepirate71-droid (T1/T13/T14), testing (T12/T15), skills noted for implementation. 
**Gaps:** none identified.
**Placeholder scan:** no TBD/TODO; content placeholders are intentional and marked (not invented facts); code snippets concrete. (The dither snippet notes the post-pass upgrade path explicitly; tests require compiling material + applied dither, not a pixel-exact look.)
**Type consistency:** Palette { id, name, vars, colors }; DEFAULT_THEME "paper-terracotta"; useTheme { theme, setTheme }; HeroScene { colors, reducedMotion }; PaletteSwitcher uses useTheme; theme ids match PALETTES ids + CSS [data-theme] keys; "retro-4" used in test matches id.
