# ADR-0001: Monorepo with pnpm Workspaces and Turborepo

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

Varsha combines multiple TypeScript applications (`apps/web`, `apps/admin`, optional `apps/business`), shared domain libraries (`packages/rwh-engine`, `packages/data-contracts`, `packages/design-system`, `packages/three-kit`, `packages/map-kit`, `packages/i18n`, `packages/config`), plus Python geospatial services (`apps/geo-api`, `data/pipelines`) and ESP32 IoT code (`iot/`). A small team and student contributors need fast onboarding, strict module boundaries (especially keeping calculation logic out of React), and reliable CI caching.

## Decision

Adopt a **single monorepo** managed by **pnpm workspaces** and **Turborepo** for all TypeScript/JavaScript projects, while co-locating non-JS projects (`apps/geo-api`, `data/pipelines`, `supabase`, `iot`) in the same repository with explicit directory boundaries.

## Alternatives Considered

1. **Multi-repo (separate repos per app/package):** Adds versioning friction when evolving `rwh-engine` and `data-contracts` alongside `apps/web`, and makes atomic PRs across schema + calculator + UI harder for students.
2. **Nx:** Powerful graph tooling and polyglot plugins, but heavier configuration overhead and steeper learning curve than Turborepo for a small team.
3. **npm / Yarn workspaces without a task runner:** Slower installs and no task-graph caching for `build`, `lint`, `typecheck`, and `test`.

## Consequences

- **Positive:** Strict phantom-dependency protection via pnpm; single `pnpm install && pnpm build && pnpm test` workflow; instant sharing of pure TypeScript calculations and Zod schemas; easy enforcement of package boundaries.
- **Negative / Risks:** Python (`uv`) and Supabase CLI workflows run alongside (not inside) pnpm, requiring clear documentation and separate CI jobs in `.github/workflows/`.
- **Revisit trigger:** If the Python geospatial team grows large enough to need independent release cadences or heavy binary dependencies, extract `apps/geo-api` or `data/pipelines` with a pinned OpenAPI contract from `docs/api/`.
