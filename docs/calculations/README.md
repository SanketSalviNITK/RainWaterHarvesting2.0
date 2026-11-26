# `docs/calculations/`

## What lives here
- Engineering documentation for every formula implemented in `packages/rwh-engine`:
  - Runoff harvesting yield and roof material coefficients (citing IS 15797 / CGWB / CPHEEO manuals)
  - First-flush diversion loss models
  - Monthly/daily storage tank water-balance simulation and reliability %
  - Recharge pit/trench/shaft sizing by soil infiltration rate and groundwater depth
  - Cost estimation, payback period, and CO₂ emission-factor calculations
  - Hand-worked numerical examples whose expected outputs are asserted in `packages/rwh-engine/tests/`.

## What must NOT live here
- Executable TypeScript code (lives in `packages/rwh-engine`) or unverified heuristics without citations.
