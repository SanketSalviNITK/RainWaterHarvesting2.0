# `packages/rwh-engine` (`@varsha/rwh-engine`)

## What lives here
- **Pure TypeScript** rainwater harvesting calculation engine:
  - Annual and daily harvest yield (`roofArea × rainfall × runoffCoeff × firstFlushFactor`)
  - Monthly/daily tank water balance (`inflow - demand - overflow`) and reliability %
  - Recharge pit/shaft sizing from soil infiltration rate and groundwater depth
  - Groundwater-stress-aware strategy advice (`store` vs. `recharge` vs. `both`)
  - Bill of materials (BOM), cost ranges, payback period, and CO₂/water-saved calculators
  - Deterministic, structured "How was this calculated?" explanation metadata with formula & data version citations
- 100% unit tests verified against hand-worked examples in `docs/calculations/`.

## What must NOT live here
- React components, DOM APIs, browser globals (`window`, `document`), or Three.js/MapLibre code.
- Network calls (`fetch`), database clients, or filesystem I/O. Every function must remain pure and deterministic.
