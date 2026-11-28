# Web Components (`apps/web/components/`)

Presentation-only React client components for Phase 1 of `@varsha/web`:

- `VarshaApp.tsx` — Top-level shell, navigation tabs, `en`/`hi`/`mr` language switcher, and view state.
- `StepwellLoader.tsx` — Creative *"First Drop → Stepwell Reservoir"* loading screen (`prefers-reduced-motion` aware) with rotating cited monsoon facts.
- `IndiaColdMap.tsx` — Interactive EPSG:3857 Web Mercator Pan-India Rainfall Cold Map rendering all 36 SOI-aligned states and 2,247 real Indian talukas (477 live MH/KA + 1,770 Phase 2+ queued), with search, PIN lookup, availability filter, pan/zoom, and cited right-hand intelligence panel.
- `RwhCalculator.tsx` — Explainable Rainwater Harvesting designer wired purely to `@varsha/rwh-engine` (`designRwhSystem`), featuring a live tank-capacity slider, Year-2 monthly water balance chart, KSCST sump & ring-well tables, statutory bylaw checker, BOM economics, print/PDF report, and `"How was this calculated?"` citation drawer.
- `DigitalTwin3D.tsx` — Phase 2 interactive Three.js WebGL 3D building & underground aquifer cutaway (with automatic 2D schematic fallback per ADR-0003), draggable roof polygon vertex editor, snapped RWH component placement with CGWB/KSCST setback validation, 365-day rainfall time-machine player, and cited design JSON export.
- `MarketplaceHub.tsx` — Phase 3 verified RWH installer marketplace featuring spatial service-area matching, DPDP-safe Design-to-RFQ builder, blind side-by-side quote comparison vs `@varsha/rwh-engine` SOR benchmarks, milestone job tracker, completed-job-only verified reviews, and GSTIN/Udyam business onboarding with admin moderation queue.
- `EcosystemHub.tsx` — Phase 4 ecosystem hub featuring the ESP32 JSN-SR04T ultrasonic tank sensor simulator + live `/api/v1/iot/ingest` test, DPDP k-anonymised municipal ward compliance dashboard (`/api/v1/impact`), CSR water-stressed block funding mode, and school rainwater challenge leaderboard.

**Rule:** Zero hydrological or sizing math belongs in these components — all domain logic lives in `@varsha/rwh-engine` and `@varsha/map-kit`.
