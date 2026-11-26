# `docs/`

## What lives here
- Project-wide technical, scientific, product, API, legal, and operational documentation:
  - `adr/`: Architecture Decision Records (`0001-*.md`, ...).
  - `calculations/`: Hydrological/engineering formulas, citations (IS 15797, CGWB manuals), and hand-worked examples verified by `packages/rwh-engine`.
  - `data/`: Dataset notes, upstream licences, spatial accuracy notes, and known issues.
  - `product/`: Personas, user journeys, wireframes, and roadmap specs.
  - `api/`: OpenAPI specifications for `apps/geo-api` and public endpoints.
  - `legal/`: DPDP Act 2023 privacy policy draft, terms of service, and Survey of India map-boundary compliance notes.
  - `runbooks/`: Operational procedures (DPDP deletion, DB restore, dataset rollback, IoT key rotation).

## What must NOT live here
- Executable application code, secrets, or large raw datasets.
