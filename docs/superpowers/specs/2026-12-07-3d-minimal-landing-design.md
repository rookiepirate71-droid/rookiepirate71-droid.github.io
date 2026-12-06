# 3D Minimal Landing Site — Design Spec

**Date:** 2026-12-07
**Project:** not_chakra working repo → published to GitHub Pages
**Status:** Approved by user

## 1. Summary

A **minimal 3D landing site for a brand/studio**. One page, no backend. Clean whitespace and quiet type, with **one subtle 3D hero object**, an **ordered-dither** treatment, a **switchable limited-color palette** (all 4 variants shipped, one default), and a **banger footer**. Built with **Vite + React + TypeScript + Three.js + React Three Fiber + drei**, statically built, deployed to **GitHub Pages** via GitHub Actions.

Working brand name: **3d minimal** (placeholder; real name/tagline can swap in). No client names, stats, bios, or project claims are invented; unknown copy uses clearly-marked placeholders.

## 2. Purpose & scope

- **Purpose:** present a studio/brand with a striking but restrained 3D landing page that loads fast and stays accessible.
- **In scope:** single-page sections (header, hero+3D, work placeholders, about, contact), dither shader, palette switcher, banger footer, static build, GitHub Pages deploy, smoke tests, accessibility + reduced-motion.
- **Out of scope (YAGNI):** routing, CMS, backend/forms backend, real project assets, scroll-driven storytelling, multiple 3D scenes, i18n, analytics.

## 3. Content policy

- **Sections, top to bottom:** Header → Hero (3D) → Work → About → Contact → Footer.
- Header: logo/name + nav (Work/About/Contact) + CTA.
- Hero: name, one-line tagline, one CTA, 3D object. Tagline + real name are placeholders.
- Work: **3 placeholder project cards**; no invented clients/results; replaceable with real images/links.
- About: one short paragraph placeholder.
- Contact: email/link CTA + footer.
- Footer (banger): giant display-type studio name or Start a project, one CTA, minimal link grid + socials + location + small print, dithered accent, **palette switcher**, back-to-top.

## 4. Architecture

- **Framework:** Vite + React 19 + TypeScript, single App component, no router, no state library.
- **Rendering:** one lazy-loaded React Three Fiber Canvas in Hero; @react-three/drei helpers; custom dither ShaderMaterial; no postprocessing dependency.
- **State:** palette theme stored as data-theme on html element; persisted in localStorage; default paper-terracotta. prefers-reduced-motion read once, subscribed via matchMedia.
- **Styling:** plain CSS + custom properties; no CSS framework. Semantic HTML.
- **Data flow:** static content; no fetching; palette → CSS vars + shader uniforms; motion prefs → canvas behavior.

## 5. Components (isolated units)

- App — page shell.
- Header — nav + CTA + logo.
- Hero — copy + HeroScene.
- HeroScene (Canvas) — 3D object + lights + dither material; handles resize, DPR cap, cleanup, reduced-motion, offscreen pause, WebGL fallback.
- DitherMaterial — ordered Bayer dither ShaderMaterial; palette colors as uniforms.
- Work / ProjectCard.
- About.
- Contact.
- Footer — banger layout + PaletteSwitcher.
- PaletteSwitcher — sets data-theme, persists choice.
- palettes.ts — the 4 palettes + CSS variable maps.
- usePrefersReducedMotion hook.

## 6. 3D hero + dither

- **Object:** single smooth rounded-box/sphere; matte meshStandardMaterial or dithered custom material; soft three-point/studio lighting; no shadows (minimal); slow auto-rotation; slight pointer parallax; drei Float optional.
- **Dither:** ordered Bayer matrix in a fragment shader; maps output to the active limited palette; applied to the 3D render; optional dithered texture/rule reused in footer.
- **Responsive/a11y:** object scales; canvas hidden from screen readers with aria-hidden; text remains the accessible content.
- **Performance:** React.lazy + Suspense; DPR capped (1..1.5); stop rendering when document hidden or offscreen; dispose geometry/material/renderer; **reduced-motion** → static, no rotation/parallax; **WebGL-unavailable** → static dithered fallback image.

## 7. Palettes (all variants shipped)

CSS custom properties; data-theme switching; default **Paper & Terracotta**. Active palette also feeds dither shader uniforms. Each palette verified for text contrast; dither kept off body text.

- paper-terracotta (Paper & Terracotta, default): #F4F1EA, #1A1A1A, #C2553A
- one-bit (1-bit Paper & Ink): #0B0B0B, #FBFAF7
- retro-4 (Retro 4-color): #F4ECD8, #1A1A1A, #2B5D8A, #E07A3F
- cool-mono (Cool mono + blue): #EEF0F2, #23262B, #3B6FD4

## 8. Styling & accessibility

- Generous whitespace, single column, restrained motion; system font stack; prefers-reduced-motion + prefers-reduced-data honored.
- Semantic landmarks (header/nav/main/section/footer), keyboard nav, visible focus, ARIA labels, skip-to-content.
- **prefers-reduced-motion:** no 3D spin/parallax; no other non-essential motion.
- Responsive down to small mobile.

## 9. Banger footer

Full-width giant display-type name/CTA; minimal link grid; socials; location; small print; dithered accent; palette switcher; back-to-top; footer element; keyboard accessible.

## 10. Build & deploy — GitHub Pages

- **Scaffold:** npm create vite@latest . -- --template react-ts; npm i three @react-three/fiber @react-three/drei.
- **Build:** npm run build → dist/.
- **Base:** user-site → base '/'.
- **Account (confirmed):** GitHub account **rookiepirate71-droid** is the API; gh authenticated (scopes repo, workflow). (Not rookiepirate71; no public user of that name found.)
- **Repo:** create **public** rookiepirate71-droid/rookiepirate71-droid.github.io (user site, served at repo root). Fresh repo; existing stale origin removed; local repo already initialized with .gitignore.
- **Deploy:** .github/workflows/deploy.yml — checkout → setup-node → npm ci → npm run build → actions/upload-pages-artifact → actions/deploy-pages; pages:write + id-token:write; enable Pages.
- **Result URL:** https://rookiepirate71-droid.github.io
- **Secrets:** none required for a public static site; no secrets committed.

## 11. Skills to load at implementation (after planning)

- threejs-fundamentals, threejs-shaders (dither), threejs-animation
- frontend-design, apple-design (restraint, reduced-motion), better-typography / better-layout / better-colors / better-accessibility
- ponytail (keep minimal), verification-before-completion, webapp-testing / browser (Playwright verification)

(Brainstorming gate: only writing-plans is invoked next; implementation skills load during execution.)

## 12. Error handling

- WebGL context creation failure → static dithered fallback; no crash.
- Suspense fallback for canvas load; no layout shift.
- Canvas resize/unmount cleanup; guard matchMedia.
- Palette persistence failures (localStorage) → silently fall back to default.
- No data fetching → no network error surface. Content placeholders clearly marked, not fake data.

## 13. Testing & success criteria

- npm run build passes; vite preview renders.
- **Playwright smoke test:** loads; **WebGL canvas renders**; no console errors; all sections + footer present; **palette switcher** toggles data-theme; **dither** applied; **reduced-motion** path (no animation); responsive mobile + desktop; keyboard focus order; fallback when WebGL disabled.
- **a11y:** semantic landmarks, contrast per palette, reduced-motion, focus visible.
- **Deploy:** CI build + deploy-pages succeed; base correct; no broken assets; reachable at GitHub Pages URL.

## 14. Open items handed to the user (not blocking design)

- Real studio name, tagline, projects, contact email, socials (placeholders used now).
- Confirm GitHub account rookiepirate71-droid vs rookiepirate71 for publishing (currently rookiepirate71-droid).

## 15. Build verification note

No build or deploy is run as part of brainstorming; implementation + verification happen after planning, with verification-before-completion (real npm run build, Playwright run, and live Pages URL check) before claiming done.
