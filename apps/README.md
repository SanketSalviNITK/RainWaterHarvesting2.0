# `apps/`

## What lives here
- Deployable applications:
  - `web/`: Primary Next.js (App Router) web application (public site, calculator, 3D digital twin, marketplace UI).
  - `business/`: Optional standalone business dashboard app (Phase 2+; Phase 1–2 routes can start under `apps/web/app/(business)/`).
  - `admin/`: Moderation, business verification, dataset status, and anonymised analytics console.
  - `geo-api/`: Containerised Python FastAPI service for heavy geospatial jobs (raster sampling, roof footprint extraction).

## What must NOT live here
- Pure hydrological calculation formulas (must live in `packages/rwh-engine`).
- Shared Zod contracts, design tokens, or map/3D reusable kits (keep in `packages/`).
- Raw datasets or database migrations (keep in `data/` and `supabase/`).
