# `apps/web/components/scene3d/`

## What lives here
- Lazy-loaded React Three Fiber digital twin components: extruded building, roof materials, gutters, downpipes, first-flush diverter, filter, storage tank, recharge pit, and cutaway soil/water-table view.
- Keyboard/form equivalents for every 3D interaction (WCAG 2.2 AA).

## What must NOT live here
- Low-level GLB/shader utilities (keep in `packages/three-kit`) or calculation formulas (`packages/rwh-engine`).
