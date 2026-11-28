# Megh Map (RainWaterHarvesting2.0)

> **Live GitHub Pages App:** https://sanketsalvinitk.github.io/RainWaterHarvesting2.0/  
> **Consultancy:** [onlysanket.in](https://onlysanket.in)  
> **Internal Workspace Scope:** `@varsha/*` (kept stable for zero package-import churn; all user-facing surfaces are branded **Megh Map**).

> **Assumptions made while scaffolding Phase 0 (please review & adjust):**
> 1. **Working name & npm scope:** Selected **Varsha** (`@varsha/*`) as the working name inside the `RainWaterHarvesting2.0` repository. Renaming later only requires updating `package.json` scopes and prose.
> 2. **License:** Kept `LICENSE` as a clear placeholder until you choose a specific license (e.g., MIT, Apache-2.0, or AGPL-3.0).
> 3. **Test runner in skeleton:** To avoid installing packages outside the prompt's listed stack before asking, the skeleton runs smoke tests via Node's built-in `node:test` runner (`>=20`). We recommend approving `vitest` (unit/contract tests) and `@playwright/test` (E2E/3D visual tests) when Phase 0/1 implementation starts.
> 4. **Phase 2 business app:** Created `apps/business/` as a minimal workspace placeholder so monorepo scripts already include it, while Phase 1–2 business routes can begin inside `apps/web/app/(business)/`.
> 5. **Added folders beyond the base spec:** Added `.vscode/` (shared editor defaults for students/small teams), `docs/runbooks/` (DPDP deletion, DB recovery, dataset rollback runbooks), and `data/catalog/_template.yaml` (enforces provenance metadata consistency).

## Vision

**Varsha** is an open, interactive 3D web platform for rainwater harvesting (RWH) across India. Anyone—from an urban homeowner or housing society RWA to a school campus or rural farmer—can locate their building on a map, inspect their roof as an interactive 3D digital twin, replay a real year of local rainfall, receive an explainable engineering design (tank sizing, recharge pit, filter, bill of materials, cost, payback, and local bylaws/subsidies), and connect with verified local businesses to get it built and monitored.

---

## System Architecture

```mermaid
flowchart TB
    subgraph Clients["Web & Mobile Browsers (PWA, 3D + 2D Fallback)"]
        Web["apps/web\nNext.js App Router\nMapLibre + deck.gl + R3F"]
        Admin["apps/admin\nModeration & Dataset Ops"]
        Biz["apps/business\n(Phase 2 Portal)"]
    end

    subgraph Shared["Shared Monorepo Packages (packages/*)"]
        Engine["rwh-engine\nPure TS Hydrology & Sizing"]
        Contracts["data-contracts\nZod Schemas & Types"]
        UI["design-system + i18n\n(en, hi, mr)"]
        Vis["three-kit + map-kit"]
    end

    subgraph Backend["Backend & Geo Compute"]
        Supabase["Supabase\nPostgres + PostGIS + Auth\nStorage + Realtime + RLS"]
        Edge["Supabase Edge Functions\nQuotes, Alerts, IoT Ingest"]
        GeoAPI["apps/geo-api\nPython FastAPI\nRaster Sampling & Footprints"]
    end

    subgraph DataAndIoT["Data Pipelines & Field Devices"]
        ETL["data/pipelines\nPython (uv, geopandas, rasterio, DuckDB)"]
        Tiles["Object Storage / CDN\nPMTiles, COG, Parquet"]
        ESP32["iot/firmware\nESP32 Ultrasonic Sensor"]
    end

    Web --> Engine
    Web --> Contracts
    Web --> UI
    Web --> Vis
    Admin --> Contracts
    Biz --> Contracts

    Web --> Supabase
    Web --> Edge
    Web --> GeoAPI
    Web --> Tiles

    Admin --> Supabase
    GeoAPI --> Tiles
    GeoAPI --> Supabase

    ETL --> Tiles
    ETL --> Supabase
    ESP32 -->|MQTT / HTTPS| Edge
    Edge --> Supabase
```

---

## How to Run Locally

### Prerequisites
- **Node.js** `>= 20` (tested on Node 24)
- **pnpm** `>= 10` (`corepack enable` or standalone install)
- **Python 3.11+ & `uv`** (for `apps/geo-api` and `data/pipelines`, Phase 1+)
- **Docker & Supabase CLI** (for local Postgres + PostGIS + Auth, Phase 1+)

### Quick Start (Skeleton Verification)

```bash
# 1. Copy environment template (names only — populate values as services are enabled)
cp .env.example .env.local

# 2. Install workspace dependencies
pnpm install

# 3. Run full verification suite
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

---

## Roadmap

1. **Phase 0 — Foundations:** Monorepo skeleton, CI/CD, design system, data catalogue, ADRs, and `packages/rwh-engine` with 100% unit test coverage against hand-worked examples.
2. **Phase 1 — Calculator MVP:** Location lookup → district/gridded rainfall → manual roof area → explainable results ("How was this calculated?"), 2D map, offline PWA calculator, and 3 languages (`en`, `hi`, `mr`).
3. **Phase 2 — 3D Digital Twin:** Automatic roof footprint detection + vertex editing, React Three Fiber 3D building twin, daily rainfall time-machine simulation, and drag-and-drop RWH component placement with snapping.
4. **Phase 3 — Marketplace:** Business onboarding with GST/Udyam verification, service-area polygons, product catalogues, design-to-RFQ matching, side-by-side quote comparison, job tracking, and verified reviews.
5. **Phase 4 — Ecosystem:** ESP32 IoT tank-level sensors, municipal ward compliance dashboards, NGO/CSR water-stressed block funding mode, school challenge mode, and public aggregated API.

---

## Architecture Decisions Summary

Full Architecture Decision Records live in [`docs/adr/`](./docs/adr/).

| Area | Choice | Alternatives Considered | Why |
|---|---|---|---|
| **Monorepo** | `pnpm` + Turborepo + TypeScript ([ADR-0001](./docs/adr/0001-monorepo-pnpm-turborepo.md)) | Nx, npm workspaces, multi-repo | Strict dependency isolation, fast remote/local caching, low learning curve for small teams/students, and shared `rwh-engine` + `data-contracts`. |
| **Map Engine** | MapLibre GL JS + deck.gl + PMTiles ([ADR-0002](./docs/adr/0002-map-engine-maplibre-deckgl-pmtiles.md)) | Mapbox GL JS, Google Maps, Leaflet | Open-source BSD/MIT stack with zero per-request tile fees, full control over Survey of India–compliant external boundary layers, and 3D building extrusions. |
| **3D Engine** | React Three Fiber + drei + 2D fallback ([ADR-0003](./docs/adr/0003-3d-engine-react-three-fiber.md)) | Babylon.js, raw Three.js, CesiumJS | Declarative React integration, rich ecosystem for shaders/LOD/Draco compression, lazy-loaded bundle with automatic 2D fallback for low-end Android phones. |
| **Database** | Supabase (Postgres + PostGIS + RLS) ([ADR-0004](./docs/adr/0004-database-supabase-postgis.md)) | Self-hosted Postgres, Firebase/Firestore, MongoDB | First-class PostGIS spatial queries (roof polygons, service areas, groundwater blocks), built-in Row Level Security for DPDP & multi-tenant privacy, and open-source portability. |
| **Auth** | Supabase Auth (Email + Phone OTP + RBAC) ([ADR-0005](./docs/adr/0005-authentication-and-authorization.md)) | Auth0, Clerk, custom JWT | Native integration with Postgres RLS (`auth.uid()`), no external per-MAU lock-in at scale, supports phone OTP essential for Indian homeowners and contractors. |
| **Data Pipeline** | Python (`uv`, geopandas, rasterio, xarray, DuckDB) + GitHub Actions ([ADR-0006](./docs/adr/0006-data-pipeline-and-provenance.md)) | Node.js ETL, Airflow, proprietary GIS | Python is the gold standard for gridded IMD NetCDF/GeoTIFF rasters and CGWB shapefiles; outputs cloud-native Parquet/COG/PMTiles with full catalog provenance. |

---

## Repository Layout

Every folder includes a local `README.md` documenting what belongs there and what must **not**.

- `apps/` — Deployable applications (`web`, `admin`, `business`, `geo-api`)
- `packages/` — Shared internal libraries (`rwh-engine`, `data-contracts`, `design-system`, `three-kit`, `map-kit`, `i18n`, `config`)
- `data/` — Dataset provenance catalog, Python ETL pipelines, committed test samples, and quality checks
- `supabase/` — SQL migrations (PostGIS + RLS), Edge Functions, dev seeds, and pgTAP tests
- `iot/` — ESP32 tank-level sensor firmware and local simulator
- `assets/` — 3D source models (`.blend`/`.glb`), textures, and licensed rain audio
- `docs/` — ADRs, calculation references, dataset notes, product docs, OpenAPI specs, legal/compliance notes, and runbooks
- `infra/` — Docker local dev stacks and deployment configurations
- `scripts/` — One-off developer automation scripts
- `.github/` — CI/CD workflows, issue templates, and PR checklist
