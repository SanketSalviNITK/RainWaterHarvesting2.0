# `packages/`

## What lives here
- Shared internal TypeScript libraries consumed across `apps/web`, `apps/admin`, and `apps/business`:
  - `rwh-engine`: Pure deterministic rainwater harvesting hydrology, sizing, financial, and compliance calculations.
  - `data-contracts`: Zod runtime schemas and TypeScript types shared across web, API, and ETL outputs.
  - `design-system`: Theme tokens and reusable accessible UI primitives.
  - `three-kit`: Reusable React Three Fiber helpers, shaders, GLB loaders, and LOD utilities.
  - `map-kit`: MapLibre GL JS styles, deck.gl layer factories, PMTiles configuration, and Survey of India boundary helpers.
  - `i18n`: Translation helpers and Indian locale/unit formatters (`en`, `hi`, `mr`).
  - `config`: Shared ESLint, Prettier, TypeScript, and Tailwind configurations.

## What must NOT live here
- App-specific routes, page layouts, or deployment configs (keep in `apps/`).
- Secrets, environment files, or raw GIS/climate datasets (keep in `data/`).
