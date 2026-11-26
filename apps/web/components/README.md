# `apps/web/components/`

## What lives here
- Feature-scoped React components organized by domain (`map`, `scene3d`, `simulation`, `calculator`, `marketplace`, `ui`).

## What must NOT live here
- Hydrological/sizing formulas (always call `@varsha/rwh-engine`).
- Direct SQL queries or secret keys.
