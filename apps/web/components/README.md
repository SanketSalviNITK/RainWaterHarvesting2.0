# Web Components (`apps/web/components/`)

Presentation-only React client components for Phase 1 of `@varsha/web`:

- `VarshaApp.tsx` — Top-level shell, navigation tabs, `en`/`hi`/`mr` language switcher, and view state.
- `StepwellLoader.tsx` — Creative *"First Drop → Stepwell Reservoir"* loading screen (`prefers-reduced-motion` aware) with rotating cited monsoon facts.
- `IndiaColdMap.tsx` — Interactive EPSG:3857 Web Mercator Pan-India Rainfall Cold Map rendering all 36 SOI-aligned states and 2,247 real Indian talukas (477 live MH/KA + 1,770 Phase 2+ queued), with search, PIN lookup, availability filter, pan/zoom, and cited right-hand intelligence panel.
- `RwhCalculator.tsx` — Explainable Rainwater Harvesting designer wired purely to `@varsha/rwh-engine` (`designRwhSystem`), featuring a live tank-capacity slider, Year-2 monthly water balance chart, KSCST sump & ring-well tables, statutory bylaw checker, BOM economics, and `"How was this calculated?"` citation drawer.

**Rule:** Zero hydrological or sizing math belongs in these components — all domain logic lives in `@varsha/rwh-engine` and `@varsha/map-kit`.
