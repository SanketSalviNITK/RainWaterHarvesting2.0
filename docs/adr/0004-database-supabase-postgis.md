# ADR-0004: Database — Supabase (PostgreSQL + PostGIS + Row Level Security)

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

Varsha stores geospatial geometries (building centroids, roof polygons, groundwater blocks, business service-area polygons), versioned reference tables (rainfall caches, bylaws, subsidies), multi-tenant marketplace records (businesses, quote requests, quotes, jobs, reviews), IoT time-series readings, and sensitive residential data governed by India's **DPDP Act 2023**.

## Decision

Use **Supabase (PostgreSQL + PostGIS)** as the primary operational database, with:
- **PostGIS** (`geography` / `geometry` + GIST indexes) for spatial joins (matching a building to its groundwater block, municipal bylaw jurisdiction, and nearby verified businesses' `service_areas`).
- **Row Level Security (RLS) enabled on every single table** from day one, verified by pgTAP tests in `supabase/tests/`:
  - Home locations remain private by default (`buildings.privacy_level = 'private'`).
  - Businesses only read `quote_requests` explicitly routed to them (`target_biz_ids`) and cannot view competitor `quotes`.
  - Public impact maps read only anonymised `impact_aggregates` with k-anonymity thresholds.
- **SQL-first portability:** Keep schema, RLS policies, and functions in standard PostgreSQL migrations (`supabase/migrations/`) so we can self-host Supabase or migrate to managed Postgres in an Indian cloud region (e.g., Mumbai/Hyderabad) for data residency if required.

## Alternatives Considered

1. **Firebase / Firestore:** Poor native geospatial polygon query support (no PostGIS equivalent) and awkward relational integrity for quotes, jobs, and verified reviews.
2. **Self-hosted PostgreSQL + custom API server:** Full control, but duplicates Auth, Storage, Realtime, and Edge Function plumbing that a small team would have to secure and maintain manually.
3. **MongoDB:** Geospatial support is weaker than PostGIS for complex MultiPolygon overlaps and lacks PostgreSQL's mature SQL RLS model.

## Consequences

- **Positive:** Unified open-source Postgres + PostGIS + Auth + Storage + Realtime stack; database-enforced multi-tenant security via RLS; straightforward Indian region hosting (Supabase Mumbai `ap-south-1` or self-hosted).
- **Negative / Risks:** High-frequency IoT telemetry (`sensor_readings`) in Phase 4 could bloat standard Postgres tables if unmanaged—plan time-based partitioning (or TimescaleDB/retention policies) before Phase 4 launch. Also guard against N+1 RLS policy overhead on spatial queries by indexing foreign keys and testing query plans.
- **Revisit trigger:** If Phase 4 IoT ingestion exceeds 100k readings/hour, introduce monthly declarative table partitioning on `sensor_readings` or offload cold telemetry to Parquet in object storage.
