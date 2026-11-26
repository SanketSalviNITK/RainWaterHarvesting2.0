## Summary
Briefly explain what this PR changes and why.

## Checklist
- [ ] Business/hydrological logic stays in `packages/rwh-engine` (never in React components)
- [ ] Unit tests added/updated (with worked examples in `docs/calculations/` if formulas changed)
- [ ] No secrets committed; any new env var names added to `.env.example`
- [ ] Every new folder has a `README.md`
- [ ] Accessibility (keyboard/form equivalent, reduced motion) and i18n (`en`/`hi`/`mr`) checked where applicable
- [ ] RLS & DPDP privacy implications reviewed (if touching `supabase/` or user location data)
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass locally

## Screenshots / Verification
Attach before/after screenshots for UI, map, or 3D changes.
