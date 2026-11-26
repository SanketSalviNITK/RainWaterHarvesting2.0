# `supabase/`

## What lives here
- Supabase backend definitions:
  - `migrations/`: Ordered SQL migrations for Postgres + PostGIS schema, indexes, functions, and Row Level Security (RLS) policies on every table.
  - `functions/`: Deno/TypeScript Edge Functions (quote matching, notifications, IoT ingest).
  - `seed/`: Synthetic development seed data (fake businesses, sample buildings, sample bylaws).
  - `tests/`: pgTAP / SQL tests asserting RLS isolation and database functions.

## What must NOT live here
- Real production credentials, real user PII in seed files, or frontend UI code.
