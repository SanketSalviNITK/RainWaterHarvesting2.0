# `apps/web` (`@varsha/web`)

## What lives here
- Next.js (App Router) web application serving public pages, the interactive RWH calculator, MapLibre + deck.gl building picker, lazy-loaded React Three Fiber 3D digital twin (with automatic 2D fallback), and the marketplace UI.
- Route groups (`app/(public)`, `app/(user)`, `app/(business)`, `app/(admin)`, `app/api`), feature components, client helpers, locale dictionaries (`en`, `hi`, `mr`), PWA static assets, and app tests.

## What must NOT live here
- Rainwater harvesting sizing or hydrological math (always import from `@varsha/rwh-engine`).
- Heavy GIS raster/vector ETL scripts (keep in `data/pipelines/` or `apps/geo-api/`).
- Service-role database secrets in any client-imported module.
