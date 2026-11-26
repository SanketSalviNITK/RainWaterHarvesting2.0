# `supabase/migrations/`

## What lives here
- Sequential, idempotent SQL migration files (`0001_*.sql`, `0002_*.sql`, ...).
- In Phase 0, these files contain commented table plans and RLS designs for all 20 domain entities. Never edit an already-applied migration once deployed; add a new migration instead.

## What must NOT live here
- Seed data (`supabase/seed/`), production credentials, or tables without explicit RLS policies.
