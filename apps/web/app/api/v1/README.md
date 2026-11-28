# Public Static API Routes (`apps/web/app/api/v1/`)

- `GET /api/v1/impact` — Statically exported (`force-static`) DPDP Act 2023 k-anonymised (`installationCount >= 5`) ward/city RWH impact JSON, hosted cleanly on GitHub Pages.

> Dynamic writes (RFQs, business onboarding, verified reviews, taluka data requests, CSR pledges, and ESP32 IoT telemetry ingest) are handled serverlessly via **Google Sheets + Apps Script** ([`infra/google-sheets/Code.gs`](../../../../infra/google-sheets/Code.gs)).
