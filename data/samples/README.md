# Sample Datasets (`data/samples/`)

Committed, lightweight, commercial-safe offline datasets for local development, deterministic unit tests, and Phase 1 Maharashtra & Karnataka execution.

## Contents

| File | Description | Primary Source & Licence |
| --- | --- | --- |
| `india-talukas-mercator.json` | All 36 SOI-aligned Indian states/UTs + 2,247 real Indian taluka polygons projected in `EPSG:3857` Web Mercator (477 live MH/KA talukas + 1,770 Phase 2+ queued talukas). Mirrored to `apps/web/public/data/india-talukas-mercator.json` for static offline PWA serving. | Survey of India boundary alignment + DataMeet / GADM sub-district polygons (ODbL / CC-BY). See `docs/legal/map-boundary-compliance.md`. |
| `mh-ka-taluka-profiles.json` | Cited monthly rainfall profiles (Jan–Dec), CGWB 2024 groundwater block classifications, NAQUIM aquifer summaries, hydrologic soil groups, municipal RWH bylaws, and PIN-code lookup seeds for Phase 1 Maharashtra & Karnataka talukas. | IMD 1971–2020 Normals (GODL-India), CHIRPS v3.0 (CC0), CGWB IN-GRES 2024 & NAQUIM, BWSSB Act Sec 72A, MH UDCPR 2020, KSCST (Dr. A. R. Shivakumar). |

## Rebuilding the India Taluka Geometry

```bash
node scripts/build-india-map-sample.mjs <states.geojson> <talukas.geojson>
```

## Plugging In Phase 2+ States

When new states are curated (e.g. Rajasthan, Gujarat, Tamil Nadu, Kerala), add their verified taluka monthly rainfall + CGWB + ULB bylaw JSON records under `data/samples/<state-slug>/` and mark their state in `liveStates` — the India Cold Map automatically transitions those talukas from **Data Pending** to **Live Cold Map**.
