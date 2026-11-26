# `apps/geo-api/`

## What lives here
- Containerised Python (FastAPI) microservice for compute-intensive geospatial workloads:
  - Sampling gridded rainfall rasters (COG / NetCDF) and soil/groundwater layers
  - Extracting and simplifying open building roof footprints around a coordinate
  - Heavy polygon/DEM queries not suited to serverless Edge Functions

## What must NOT live here
- Frontend UI, authentication management (delegated to Supabase Auth), or duplicate RWH financial/sizing math (lives in `packages/rwh-engine`).
- Raw downloaded datasets committed to git (mount or fetch processed artifacts from object storage).
