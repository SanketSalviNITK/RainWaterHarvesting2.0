# `packages/i18n` (`@varsha/i18n`)

## What lives here
- Translation tooling, supported locale registry (`en`, `hi`, `mr`), and Indian locale/unit formatters (`en-IN` lakh/crore number formatting, INR currency, litres/kL, mm rainfall, m²/sq.ft).

## What must NOT live here
- App-specific page copy JSON bundles (keep in `apps/web/locales/`).
- React UI widgets or network calls.
