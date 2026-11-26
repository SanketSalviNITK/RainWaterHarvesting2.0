# `infra/`

## What lives here
- Infrastructure-as-code and local orchestration definitions:
  - `docker/`: Local Docker Compose files for `apps/geo-api`, PMTiles tile server, and optional local analytics.
  - `deploy/`: Hosting configuration templates (Vercel/Netlify for web apps, Fly.io/Render for `apps/geo-api`).

## What must NOT live here
- Plaintext secrets, TLS private keys, or application business logic.
