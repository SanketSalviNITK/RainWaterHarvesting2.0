# `scripts/`

## What lives here
- One-off developer productivity scripts: local environment bootstrap, database reset/seed helpers, OpenAPI/Supabase type generation, and asset compression helpers.

## What must NOT live here
- Scheduled data ETL pipelines (keep in `data/pipelines/`) or runtime application code (`apps/`, `packages/`).
- Embedded secrets or credentials.
