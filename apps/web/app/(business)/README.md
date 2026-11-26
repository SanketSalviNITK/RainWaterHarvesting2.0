# `apps/web/app/(business)/`

## What lives here
- Business onboarding, catalogue editor, service-area map, incoming RFQs, quote submission, and job progress routes (until/unless split into `apps/business/` in Phase 2+).

## What must NOT live here
- Access to leads not explicitly matched to the signed-in business (enforced via Supabase RLS).
