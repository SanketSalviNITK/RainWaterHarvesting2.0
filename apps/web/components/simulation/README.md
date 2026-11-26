# `apps/web/components/simulation/`

## What lives here
- Rainfall time-machine timeline slider, dry/normal/wet/climate scenario picker, particle rain, pipe flow animation, tank fill/overflow visuals, and reduced-motion fallbacks.

## What must NOT live here
- Daily water-balance math (compute in `packages/rwh-engine` and feed state into visuals).
