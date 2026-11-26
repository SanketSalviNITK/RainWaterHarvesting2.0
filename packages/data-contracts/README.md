# `packages/data-contracts` (`@varsha/data-contracts`)

## What lives here
- Zod runtime validation schemas and generated TypeScript types shared across `apps/web`, `apps/admin`, `apps/business`, `packages/rwh-engine`, Supabase Edge Functions, and `apps/geo-api` OpenAPI contracts.
- Versioned data provenance headers and domain enums (roof materials, groundwater block categories, job statuses).

## What must NOT live here
- Business logic or hydrological calculations (keep in `packages/rwh-engine`).
- React components, API client fetchers, or database credentials.
