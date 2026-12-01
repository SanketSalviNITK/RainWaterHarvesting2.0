# Megh Map — Static 22-Language Translation Dictionaries

This directory holds lazy-loaded static JSON translation dictionaries (`<locale>.json`) covering all **22 Eighth-Schedule Constitutional Languages of India** (English `en` is the built-in default source).

- Loaded on demand by [page-translator.ts](file:///c:/Users/sanke/OneDrive/Documents/Antigravity%20Projects/RainWaterHarvesting2.0/apps/web/lib/page-translator.ts) when a user picks a language from the header dropdown.
- Translates all 5 Megh Map tabs (Pan-India Cold Map, RWH Calculator, 3D Digital Twin, Marketplace, Ecosystem), tooltips, tables, statutory bylaws, and regional hydrological insights with zero external runtime API keys.
- Compatible with static GitHub Pages hosting (`output: "export"`).
