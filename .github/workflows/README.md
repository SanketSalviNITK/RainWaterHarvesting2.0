# `.github/workflows/`

## What lives here
- Automated CI/CD pipelines:
  - `ci.yml`: Install, lint, type-check, test, and build on every push and pull request.
  - `data-refresh.yml`: Scheduled/manual data pipeline refresh skeleton (Phase 1+).
  - `e2e.yml`: Playwright end-to-end and 3D visual regression workflow skeleton (Phase 1/2+).

## What must NOT live here
- Unpinned untrusted third-party actions or hardcoded credentials.
