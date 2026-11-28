# Public & IoT API Routes (`apps/web/app/api/v1/`)

Phase 4 Next.js Route Handlers:

- `GET /api/v1/impact` — Returns DPDP Act 2023 k-anonymised (`installationCount >= 5`) ward/city RWH impact aggregates, CO₂ avoided (CEA `0.727 kg CO2/kWh`), and water-stressed CSR project counts. Never exposes individual household locations or PII.
- `POST /api/v1/iot/ingest` — Validates incoming ESP32 waterproof ultrasonic tank-level payloads via `@varsha/data-contracts` (`SensorReadingPayloadSchema`) and computes fill %, litres stored, and overflow/low-battery alerts.
