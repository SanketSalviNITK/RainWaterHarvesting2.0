# `packages/three-kit` (`@varsha/three-kit`)

## What lives here
- Reusable Three.js / React Three Fiber primitives: Draco/Meshopt GLB loaders, level-of-detail (LOD) helpers, WebGL capability detection (triggering 2D fallback), custom rain/water shaders, and snapping/placement math.

## What must NOT live here
- Raw `.blend` source files or large binary textures (keep in `assets/`).
- Hydrology formulas or marketplace state (keep in `packages/rwh-engine` and `apps/web`).
