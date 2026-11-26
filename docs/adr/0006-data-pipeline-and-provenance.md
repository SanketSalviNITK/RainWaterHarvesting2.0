# ADR-0006: Data Pipeline, Geospatial Compute, and Provenance Architecture

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

Varsha depends on heterogeneous Indian scientific and regulatory datasets: IMD daily gridded rainfall (0.25° NetCDF/GRD), CGWB groundwater block classifications and water-table depth, soil infiltration datasets, open building footprints (Overture/OSM/Google Open Buildings), Survey of India–aligned administrative boundaries, and municipal RWH bylaws/subsidies. Every user-facing calculation must cite the exact dataset version and licence used.

## Decision

Split data processing into two clear layers—both in **Python (`uv`)**:
1. **Offline batch ETL (`data/pipelines/`):** Uses `uv`, `pandas`, `geopandas`, `rasterio`, `xarray`, and `DuckDB` to execute reproducible `fetch → clean → transform → validate → publish` pipelines, outputting cloud-native formats (**Parquet / GeoParquet**, **Cloud-Optimized GeoTIFF**, **PMTiles**) and versioned Postgres tables (`rainfall_cache`, `groundwater_blocks`).
2. **Orchestration:** Start with **scheduled/manual GitHub Actions** (`.github/workflows/data-refresh.yml`) for zero infrastructure cost in Phases 0–2; graduate to **Prefect** only when pipeline count or runtime exceeds GitHub Actions runner limits.
3. **Online heavy geo compute (`apps/geo-api/`):** A containerised **FastAPI** service reading published COG/Parquet artifacts for on-demand raster sampling and roof-footprint extraction, keeping the Next.js server lightweight.
4. **Mandatory provenance & validation:** Every dataset requires a YAML entry in `data/catalog/` (source, licence, version, fetch date, transform script, known issues) and automated validation checks in `data/quality/` (Pandera / Great Expectations).

## Alternatives Considered

1. **Node.js / TypeScript ETL:** Weak ecosystem for NetCDF (`xarray`), raster reprojection (`rasterio`/GDAL), and large geospatial joins compared to Python.
2. **Apache Airflow from day one:** Too operationally heavy (scheduler, metadata DB, worker cluster) for mostly annual/quarterly Indian climate and groundwater refreshes.
3. **Loading raw rasters directly into PostGIS:** Bloats Postgres storage and slows backups; cloud-native COG/Parquet + cached summaries in Postgres is faster and cheaper.

## Consequences

- **Positive:** Industry-standard scientific Python stack; reproducible, auditable data provenance; near-zero orchestration cost in early phases; offline PWA calculator can consume compact pre-aggregated district rainfall JSON/Parquet slices.
- **Negative / Risks:** Two-language stack (TypeScript + Python) requires clear schema synchronization via `packages/data-contracts` and `docs/api/` OpenAPI specs. Also, upstream Indian government portals occasionally change URLs or formats—pipelines must fail loudly with quality alerts rather than overwriting good published versions.
- **Revisit trigger:** Adopt Prefect (or Dagster) if daily real-time weather/forecast ingestion or >10 interdependent pipelines are introduced in Phase 3+.
