# `infra/deploy/`

## What lives here
- Deployment manifests and environment promotion configs for hosting providers (Vercel/Netlify for Next.js apps; Fly.io/Render for `apps/geo-api`; CDN rules for PMTiles).

## What must NOT live here
- API tokens, production `.env` files, or manual ad-hoc server scripts.
