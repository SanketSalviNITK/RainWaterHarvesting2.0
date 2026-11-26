# `packages/config` (`@varsha/config`)

## What lives here
- Shared developer-tooling presets: ESLint flat config (`eslint/base.mjs`), Prettier config (`prettier/index.json`), Tailwind preset (`tailwind/preset.ts`), and base TypeScript config reference (`tsconfig/base.json`).

## What must NOT live here
- Runtime application code, secrets, or environment-specific URLs.
