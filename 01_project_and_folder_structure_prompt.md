# Prompt 1: Project brief and folder structure

> Copy everything below the line into your AI coding assistant (Claude Code, Cursor, etc.) inside an empty folder.
> Replace anything in [square brackets].

---

## Role

You are a senior full-stack architect who has shipped 3D web apps (Three.js / React Three Fiber), GIS platforms (MapLibre, PostGIS) and two-sided marketplaces. You write clean, typed, well-documented code and you scaffold projects so a small team (or students) can grow them safely.

## Your task in this step

**Do not build features yet.** Create the complete folder structure for the project described below, with:

1. Every folder listed in "Folder structure", plus any you think is missing (explain additions).
2. A short `README.md` in each top-level folder and each package/app explaining what lives there and what must NOT live there.
3. Root config: `package.json` (pnpm workspaces), `pnpm-workspace.yaml`, `turbo.json`, `tsconfig.base.json`, `.editorconfig`, `.gitignore`, `.env.example` (names only, no values), `LICENSE` placeholder, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`.
4. Empty-but-valid entry files (e.g. `index.ts` exporting nothing yet) so `pnpm install && pnpm build && pnpm test` all succeed on the empty skeleton.
5. A root `README.md` with: the vision (one paragraph), architecture diagram (Mermaid), how to run locally, the roadmap phases below, and a "Decisions" table (choice, alternatives, why).
6. `docs/adr/0001-*.md` Architecture Decision Records for: monorepo, map engine, 3D engine, database, auth, data pipeline.
7. A GitHub Actions workflow that installs, lints, type-checks, tests and builds.

When done, print the final tree and a checklist of what you created. Ask me before installing anything beyond the stack listed here.

## The project

**Working name:** [Varsha / JalSetu / your name]. A modern, interactive 3D web platform for **rainwater harvesting (RWH) in India**. Anyone can see how much rain falls on *their* roof, watch it simulated in 3D, get a design (tank size, recharge pit, filter, cost, payback), check local rules and subsidies, and hire verified local businesses to build it.

### Who it is for

| User | What they want |
|---|---|
| Homeowner / tenant | "How much water can my roof give me, what should I build, what will it cost, who can build it?" |
| Housing society / apartment RWA | Shared system for a big roof, cost split, compliance certificate for the municipality |
| School / college / office campus | Multiple buildings, dashboards, a teaching mode for students |
| Farmer / rural user | Farm ponds, roof + land runoff, low-bandwidth mode, local language |
| **Businesses** (installers, plumbers, tank & filter makers, civil contractors, consultants) | Leads, quotes, profile, reviews, catalogue, job tracking |
| Municipal / government officer | Ward-level adoption maps, compliance tracking, aggregated (anonymised) data |
| NGO / CSR funder | Find high-impact areas (water-stressed blocks), fund and track installations |

### Core experiences

1. **Find my building:** search an address or tap the map. A 3D city view (MapLibre GL + 3D building extrusions) flies to the location. The roof outline is auto-detected from open building footprints. The user can correct it by dragging vertices, or draw it by hand.
2. **3D digital twin:** the selected building becomes an interactive 3D model (React Three Fiber). Roof type and material are chosen visually (flat RCC, sloped tile, metal sheet), with gutters, downpipes, first-flush diverter, filter, storage tank and recharge pit placed by drag-and-drop with snapping.
3. **Rain simulation:** a "time machine" slider plays a real year of rainfall for that location (daily data). Particle rain falls on the roof, water flows through pipes, the tank fills and overflows, and the recharge pit soaks water into the ground (a cut-away soil view showing the water table). Users can compare a dry year, a normal year and a wet year, and a future-climate scenario.
4. **Calculator and design engine** (deterministic, unit-tested, explainable):
   - Harvest (litres) = roof area (m²) × rainfall (mm) × runoff coefficient (by roof material) × first-flush losses
   - Monthly tank water balance (inflow − demand − overflow) to recommend tank size, with reliability % (days demand is met)
   - Recharge structure sizing from soil infiltration rate and groundwater depth
   - Groundwater-stress-aware advice: "store" vs "recharge" vs "both", using the block's official groundwater category
   - Bill of materials, cost range (from schedule-of-rates data and vendor prices), payback period, CO₂ and water saved
   - Every number shows "How was this calculated?" with the formula and data source
5. **Rules and money:** city/state bylaw checker (is RWH mandatory for this plot size? what does the municipality require?) and a subsidy/rebate finder. Data-driven, versioned, with the source document linked.
6. **Marketplace (businesses connected):**
   - Business onboarding with verification (GST/Udyam number, sample work photos, admin approval)
   - Service areas on the map, catalogue (tanks, filters, pipes) with prices
   - The user's design becomes a **request for quote** sent to matching nearby businesses; businesses bid; the user compares quotes side by side
   - Site-visit booking, chat, job status (requested → surveyed → quoted → installing → done)
   - Verified reviews only from completed jobs; photos of the finished system
   - Commission / subscription model hooks (no payments in phase 1, but design the data model for it)
7. **After installation:** optional IoT tank-level sensor (ESP32 + ultrasonic sensor publishing over MQTT/HTTPS) shows real tank level on the 3D model; maintenance reminders (clean the filter before monsoon); monthly "water saved" report.
8. **Community and impact:** ward/city leaderboards (litres harvested), a public impact map (aggregated and anonymised), shareable "My roof saved X litres" cards, and a school challenge mode.
9. **Learn mode:** short interactive explainers (how first-flush works, why recharge matters) built into the 3D scene.

### Non-functional requirements

- **Performance:** first load under 3 s on a mid-range Android phone over 4G. 3D loads lazily, with level of detail. A 2D fallback runs automatically on low-end devices or when WebGL is unavailable.
- **Offline / low bandwidth:** installable PWA; the calculator works offline with cached district rainfall.
- **Languages:** English, Hindi and Marathi first, via i18n with all strings in translation files. Numbers and units use the Indian locale (lakh, crore optional).
- **Accessibility:** WCAG 2.2 AA; every 3D interaction has a keyboard/form equivalent; reduced-motion mode.
- **Privacy and law:** follow India's DPDP Act 2023 (consent, purpose limitation, deletion). Precise home locations are private by default. Public maps show only aggregated data.
- **Maps:** India's external boundaries must be shown as per the Survey of India. Document which basemap and boundary data we use and why.
- **Security:** Row Level Security on every table; businesses see only leads sent to them; rate limiting; audit log for admin actions.
- **Data provenance:** every dataset has a catalogue entry (source, licence, version, date fetched, transform script). Results cite the data version used.
- **Testing:** unit tests for every calculation (against hand-worked examples), contract tests for APIs, Playwright end-to-end tests for the main journeys, and visual tests for the 3D scene.

### Tech stack (suggested; challenge it in the ADRs if you disagree)

- **Monorepo:** pnpm + Turborepo, TypeScript everywhere in JavaScript land
- **Web app:** Next.js (App Router), React, Tailwind CSS, shadcn/ui
- **3D:** Three.js via React Three Fiber + drei; glTF/GLB assets compressed with Draco/Meshopt; custom shaders for rain and water
- **Maps:** MapLibre GL JS + deck.gl; vector tiles as PMTiles (self-hostable, no per-request fees)
- **Backend:** Supabase (Postgres + PostGIS, Auth, Storage, Realtime, Edge Functions)
- **Compute:** Python (FastAPI) service for heavy geo jobs (raster sampling, footprint extraction), containerised
- **Data pipeline:** Python (uv, pandas, geopandas, rasterio, xarray, DuckDB), orchestrated by scheduled GitHub Actions or Prefect; outputs Parquet / PMTiles / Postgres tables
- **IoT:** ESP32 firmware (Arduino/PlatformIO) + MQTT, or HTTPS to an Edge Function
- **Analytics:** privacy-friendly (self-hosted Plausible or PostHog)

### Folder structure (create this, then improve it)

```
[project]/
├─ apps/
│  ├─ web/                     # Next.js app: public site, calculator, 3D twin, marketplace UI
│  │  ├─ app/                  # routes: (public), (user), (business), (admin), api/
│  │  ├─ components/
│  │  │  ├─ map/               # MapLibre + deck.gl layers, building picker, roof editor
│  │  │  ├─ scene3d/           # R3F scene: building, roof, gutters, tank, pit, soil cut-away
│  │  │  ├─ simulation/        # rain particles, water flow, timeline controls
│  │  │  ├─ calculator/        # forms, results, "how was this calculated" panels
│  │  │  ├─ marketplace/       # listings, quotes, compare, booking, reviews
│  │  │  └─ ui/                # shared design-system components
│  │  ├─ lib/                  # client helpers, API clients, feature flags
│  │  ├─ locales/              # en, hi, mr translation files
│  │  ├─ public/               # static assets, PWA manifest, icons
│  │  └─ tests/                # unit + Playwright e2e
│  ├─ business/                # (optional, phase 2) separate business dashboard app
│  ├─ admin/                   # moderation, verification, dataset status, analytics
│  └─ geo-api/                 # Python FastAPI: raster sampling, footprints, heavy jobs
├─ packages/
│  ├─ rwh-engine/              # PURE TypeScript calculation library (no UI, no network), 100% tested
│  ├─ data-contracts/          # Zod schemas + generated TS types shared by web, API and pipeline
│  ├─ design-system/           # tokens, theme, shared React components
│  ├─ three-kit/               # reusable 3D components, shaders, GLB loaders, LOD helpers
│  ├─ map-kit/                 # map styles, layer factories, tile URLs
│  ├─ i18n/                    # translation tooling, locale formatters
│  └─ config/                  # shared eslint, tsconfig, tailwind, prettier configs
├─ data/
│  ├─ catalog/                 # one YAML file per dataset: source, licence, version, fields, refresh
│  ├─ pipelines/               # Python ETL: fetch → clean → transform → publish (one folder per dataset)
│  ├─ raw/                     # gitignored downloads
│  ├─ processed/               # gitignored outputs (Parquet, GeoParquet, COG, PMTiles)
│  ├─ samples/                 # small committed samples for tests and offline demo
│  └─ quality/                 # data validation (Great Expectations / pandera), reports
├─ supabase/
│  ├─ migrations/              # SQL: schema, PostGIS, RLS policies, functions
│  ├─ functions/               # Edge Functions: quotes, notifications, IoT ingest
│  ├─ seed/                    # dev seed data (fake businesses, sample buildings)
│  └─ tests/                   # pgTAP / SQL tests for RLS and functions
├─ iot/
│  ├─ firmware/                # ESP32 tank-level sensor (PlatformIO)
│  └─ simulator/               # fake sensor for development
├─ assets/
│  ├─ models/                  # source .blend files + exported .glb (tanks, filters, pits)
│  ├─ textures/
│  └─ audio/                   # rain ambience (licensed or generated)
├─ docs/
│  ├─ adr/                     # architecture decision records
│  ├─ calculations/            # every formula, with references and worked examples
│  ├─ data/                    # dataset notes, licences, known issues
│  ├─ product/                 # personas, journeys, wireframes, roadmap
│  ├─ api/                     # OpenAPI spec for geo-api and public endpoints
│  └─ legal/                   # privacy policy draft, terms, map-boundary compliance note
├─ infra/
│  ├─ docker/                  # local dev: geo-api, tile server
│  └─ deploy/                  # hosting configs (Vercel/Netlify for web, Fly/Render for geo-api)
├─ scripts/                    # one-off dev scripts (setup, reset db, generate types)
├─ .github/
│  ├─ workflows/               # ci.yml, data-refresh.yml, e2e.yml
│  ├─ ISSUE_TEMPLATE/
│  └─ pull_request_template.md
└─ (root config files listed above)
```

### Data model (create empty migration files with commented table plans)

`profiles`, `buildings` (geometry, roof polygon, roof type, owner, privacy), `designs` (inputs, engine version, results JSON, data versions), `rainfall_cache`, `groundwater_blocks`, `bylaws` (versioned rules), `subsidies`, `businesses`, `business_services`, `service_areas` (polygons), `catalogue_items`, `quote_requests`, `quotes`, `jobs`, `job_events`, `reviews`, `sensors`, `sensor_readings`, `impact_aggregates`, `audit_log`.

### Roadmap (put this in the README)

1. **Phase 0, foundations:** this skeleton, CI, design system, data catalogue, `rwh-engine` with tests.
2. **Phase 1, calculator MVP:** location → rainfall → roof area (manual) → results with explanations, 2D map, 3 languages.
3. **Phase 2, 3D:** auto roof detection, 3D twin, rain simulation, component placement.
4. **Phase 3, marketplace:** business onboarding, verification, quote requests, comparison, reviews.
5. **Phase 4, ecosystem:** IoT sensors, municipal dashboard, CSR mode, school challenge, public API.

### Rules for you

- Keep business logic in `packages/rwh-engine`, never inside React components.
- No secrets in the repo; `.env.example` lists names only.
- Every folder you create gets a README with its purpose.
- Prefer open data and open-source tools; flag anything with paid or restrictive licences.
- If anything here is ambiguous, list your assumptions at the top of the root README instead of guessing silently.
