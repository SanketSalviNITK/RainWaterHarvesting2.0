# `apps/web/app/api/`

## What lives here
- Lightweight Next.js Route Handlers (BFF proxies, health checks, webhook bridges) validated with `@varsha/data-contracts`.

## What must NOT live here
- Heavy GIS raster/footprint processing (keep in `apps/geo-api/`) or core RWH math (keep in `packages/rwh-engine`).
