# `data/catalog/`

## What lives here
- One YAML provenance file per dataset (e.g., `imd-daily-rainfall.yaml`, `cgwb-groundwater-blocks.yaml`, `india-bylaws.yaml`) recording upstream URL, licence, version, fetch date, spatial resolution, transform script, and caveats.
- `_template.yaml` as the mandatory schema template for all new datasets.

## What must NOT live here
- Raw data files, credentials, or ETL execution scripts (keep scripts in `data/pipelines/`).
