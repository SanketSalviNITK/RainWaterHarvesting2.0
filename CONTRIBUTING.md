# Contributing to Varsha (RainWaterHarvesting2.0)

Thank you for your interest in contributing! This repository is designed so a small team and students can collaborate safely across web, 3D, GIS, backend, data pipelines, and IoT.

## Ground Rules

1. **Respect folder boundaries:** Read the `README.md` in any folder before adding files to it.
2. **Pure calculation logic:** All hydrological, sizing, financial, and compliance calculations belong strictly in `packages/rwh-engine`—never inside React components or API handlers.
3. **Every calculation needs proof:** Add a worked hand-calculation reference in `docs/calculations/` and unit tests in `packages/rwh-engine` for every formula.
4. **Data provenance first:** Never add raw data files directly to the app. Register every dataset in `data/catalog/` with source, licence, version, and refresh cadence.
5. **No secrets in git:** Use `.env.local` locally and document only variable names in `.env.example`.
6. **India compliance:**
   - Follow the DPDP Act 2023 (precise home coordinates remain private by default; public maps are aggregated/anonymised).
   - Ensure map layers displaying India's external boundaries adhere to Survey of India guidelines (see `docs/legal/`).
7. **Accessibility & performance:** Every 3D interaction must have a keyboard/form equivalent (WCAG 2.2 AA) and gracefully degrade on low-end Android devices.

## Development Workflow

```bash
# 1. Install dependencies
pnpm install

# 2. Run checks locally before opening a PR
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Branching & Pull Requests

- Create a feature branch from `main` (e.g. `feat/rwh-engine-water-balance`, `docs/adr-0007-payments`).
- Keep pull requests focused and small.
- Fill out `.github/pull_request_template.md`, including screenshots for UI/3D changes and worked examples for calculation changes.
- For major architectural changes, propose a new ADR in `docs/adr/`.

## Code of Conduct

All contributors must follow our [Code of Conduct](./CODE_OF_CONDUCT.md).
