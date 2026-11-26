# `data/`

## What lives here
- Everything related to dataset provenance, ETL transformation, validation, and small test fixtures:
  - `catalog/`: One YAML file per dataset documenting source, licence, version, schema, and refresh schedule.
  - `pipelines/`: Python ETL jobs (`uv`, pandas, geopandas, rasterio, xarray, DuckDB) organized one folder per dataset.
  - `raw/`: Gitignored local downloads from upstream providers.
  - `processed/`: Gitignored outputs (Parquet, GeoParquet, COG, PMTiles) before upload to object storage / Postgres.
  - `samples/`: Small committed sample slices used in unit/integration tests and offline demos.
  - `quality/`: Data validation suites (Great Expectations / pandera) and quality reports.

## What must NOT live here
- Large binary files or un-gitignored upstream dumps.
- Paid/proprietary datasets without an explicit licence review in `data/catalog/`.
- Application UI code or secrets.
