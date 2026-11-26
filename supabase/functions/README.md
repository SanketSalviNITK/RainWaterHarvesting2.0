# `supabase/functions/`

## What lives here
- Supabase Edge Functions (Deno/TypeScript) for server-side workflows requiring secret keys or webhook verification:
  - Quote matching and RFQ fan-out (`quotes/`)
  - Maintenance and monsoon-prep notifications (`notifications/`)
  - Authenticated ESP32 sensor telemetry ingestion (`iot-ingest/`)

## What must NOT live here
- Heavy GIS raster computation (use `apps/geo-api/`) or duplicated RWH calculation math (share via `@varsha/rwh-engine` / `@varsha/data-contracts`).
