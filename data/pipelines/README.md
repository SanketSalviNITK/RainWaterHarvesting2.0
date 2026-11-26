# `data/pipelines/`

## What lives here
- Python ETL pipelines (`uv`, pandas, geopandas, rasterio, xarray, DuckDB) arranged as one subfolder per dataset following the standard stages: `fetch → clean → transform → validate → publish`.

## What must NOT live here
- Downloaded raw files (`data/raw/`), generated artifacts (`data/processed/`), or secrets.
