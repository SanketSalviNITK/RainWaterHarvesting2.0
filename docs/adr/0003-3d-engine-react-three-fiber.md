# ADR-0003: 3D Engine — React Three Fiber with Lazy Loading and Automatic 2D Fallback

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

Users need an intuitive 3D digital twin of their building (extruded roof, gutters, downpipes, first-flush diverter, filter, storage tank, recharge pit, and cutaway soil/water-table view) with an animated daily rain simulation. At the same time, many Indian users access the platform on budget/mid-range Android phones over 4G, some browsers lack WebGL2, and WCAG 2.2 AA accessibility requires non-visual/keyboard equivalents.

## Decision

Use **Three.js via React Three Fiber (R3F) + `@react-three/drei`** for the interactive 3D digital twin, governed by strict performance and accessibility rules:
1. **Lazy loading:** All R3F / Three.js bundles are dynamically imported only when entering the 3D twin view; the landing page and Phase 1 calculator never download Three.js.
2. **Asset compression & LOD:** All `.glb` models in `assets/models/` use Draco/Meshopt compression and at least two Level-of-Detail tiers.
3. **Automatic 2D fallback:** `packages/three-kit` detects WebGL availability, hardware concurrency/GPU tier, and `prefers-reduced-motion`, automatically degrading to an interactive 2D schematic SVG/Canvas view when needed.
4. **WCAG 2.2 AA parity:** Every drag-and-drop placement or 3D parameter has a synchronized keyboard-accessible form control.
5. **Pure simulation math:** Rain particle and tank-fill animations read precomputed outputs from `packages/rwh-engine`—no hydrology calculations live inside shaders or R3F components.

## Alternatives Considered

1. **Babylon.js:** Excellent engine, but heavier bundle size and less idiomatic React state integration compared to R3F.
2. **Raw Three.js (imperative):** Lower abstraction, but harder for a small React team/students to maintain component lifecycle, disposal, and synchronized UI state cleanly.
3. **CesiumJS:** Strong for globe-scale 3D GIS, but overkill and too heavy (>1 MB) for mid-range mobile phones doing single-building component placement.

## Consequences

- **Positive:** Shared React component model, clean separation of 3D helpers in `packages/three-kit`, huge ecosystem of custom shaders/drei utilities, and fast initial page load thanks to lazy loading.
- **Negative / Risks:** Three.js memory leaks if geometries/materials are not disposed properly; requires automated headless WebGL visual regression tests in CI (Phase 2).
- **Revisit trigger:** If mobile GPU compatibility issues exceed acceptable thresholds even with LOD, prioritize making the 2D schematic the default on mobile with an explicit "Open 3D View" opt-in button.
