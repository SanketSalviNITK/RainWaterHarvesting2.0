# `supabase/tests/`

## What lives here
- pgTAP and SQL verification scripts testing Row Level Security (RLS) isolation (e.g., proving Business A cannot read leads sent only to Business B, and public users cannot read private home coordinates) and PostGIS helper functions.

## What must NOT live here
- Frontend E2E tests (`apps/web/tests/`) or calculation engine unit tests (`packages/rwh-engine/tests/`).
