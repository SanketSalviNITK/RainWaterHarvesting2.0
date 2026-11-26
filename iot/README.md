# `iot/`

## What lives here
- Optional Phase 4 hardware and simulation code for live tank-level monitoring:
  - `firmware/`: ESP32 + ultrasonic sensor firmware (PlatformIO / Arduino) publishing over MQTT or HTTPS to a Supabase Edge Function.
  - `simulator/`: Local fake sensor script generating synthetic tank fill/drain telemetry for development and CI tests.

## What must NOT live here
- Hardcoded Wi-Fi SSIDs, passwords, or device ingest tokens.
- Web dashboard UI (keep in `apps/web`).
