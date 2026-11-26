# `packages/map-kit` (`@varsha/map-kit`)

## What lives here
- MapLibre GL JS style definitions, deck.gl layer factories, PMTiles URL builders, 3D building extrusion layers, and Survey of India–compliant external boundary overlay configuration.

## What must NOT live here
- Hardcoded commercial API keys or secrets (inject tile URLs via env vars).
- RWH sizing formulas or UI modals (keep in `packages/rwh-engine` and `apps/web/components/map/`).
