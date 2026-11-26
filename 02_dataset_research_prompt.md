# Prompt 2: Find the best free datasets for the platform

> Use this with an AI assistant that can **browse the web** (e.g. Claude with web search, or a "deep research" mode).
> Replace anything in [square brackets]. Run it after Prompt 1, so the output can go into `data/catalog/`.

---

## Role

You are a geospatial data engineer and research librarian specialising in Indian open data (IMD, CGWB, India-WRIS, Bhuvan, data.gov.in) and global earth-observation datasets. You are careful about licences and you never present a dataset you have not checked.

## Context

We are building **[project name]**, a 3D web platform for rainwater harvesting (RWH) in India. A user picks their building on a map. We estimate roof area, simulate a real year of rain on a 3D model of the building, size a storage tank and/or recharge pit, estimate cost and payback, check local rules and subsidies, and connect the user to verified local businesses. Users are households, housing societies, schools, farmers, businesses and municipal officers. First regions: [e.g. Maharashtra and Karnataka], then all of India.

## Your task

Find the **best free datasets** for each data need below, verify them, and recommend one primary and one fallback per need.

### Data needs

| # | Need | What the platform uses it for | Ideal spec |
|---|---|---|---|
| 1 | **Daily rainfall, historical** | Year-long simulation, monthly water balance, dry/normal/wet years | Daily, ≤ 0.25° (better: ≤ 5 km), 30+ years, all India |
| 2 | **Rainfall normals** by district/taluk | Fast calculator, offline mode | Monthly normals per district and sub-district |
| 3 | **Rainfall intensity** (hourly/sub-hourly, IDF curves) | Gutter, downpipe, first-flush and overflow sizing | Hourly or better, or published IDF curves per city |
| 4 | **Near-real-time rainfall/forecast** | "It rained 40 mm yesterday: your tank gained X L"; monsoon alerts | Daily updates, simple API |
| 5 | **Future climate projections** | "Your system in 2040" scenario | Downscaled CMIP6 precipitation over India |
| 6 | **Administrative boundaries** (state → district → sub-district → village/ward) | Location pickers, joins, aggregation | Current boundaries, official codes (LGD), legally compliant India boundary |
| 7 | **Urban ward boundaries** (major cities) | Ward leaderboards, municipal dashboards | Ward polygons with names/IDs |
| 8 | **Building footprints** | Auto-detect the roof outline and area | Polygons with confidence, good coverage of Indian cities and villages |
| 9 | **Building height / 3D** | Extrude buildings in the 3D city view | Height or floor count where available |
| 10 | **Roof material/type** | Default runoff coefficient | Any statistics (e.g. Census houselisting "material of roof") by district |
| 11 | **High-resolution imagery** (display only) | Show the actual roof under the outline | Free basemap tiles whose terms allow our use |
| 12 | **Groundwater stage of extraction** | "Store" vs "recharge" advice | Block/assessment-unit level, latest assessment year |
| 13 | **Groundwater levels** | Depth to water, for recharge pit design | Observation-well time series with coordinates |
| 14 | **Groundwater quality** | Warn where recharge needs care | Well-level or block-level quality parameters |
| 15 | **Aquifer maps** | Recharge suitability | Aquifer type polygons (e.g. NAQUIM) |
| 16 | **Soil texture / hydrologic soil group / infiltration** | Recharge pit/trench sizing | ≤ 250 m raster or soil map polygons |
| 17 | **Elevation (DEM)** | Slope and drainage for ground-level harvesting | 30 m or better |
| 18 | **Land use / land cover, impervious surfaces** | Campus/land runoff, urban heat context | 10 m, recent year |
| 19 | **Population and households** | Default demand, aggregation, impact estimates | District/sub-district/ward counts |
| 20 | **Water supply context** | Is there piped supply? water stress? | Village/town-level (e.g. Jal Jeevan Mission) |
| 21 | **Existing water bodies and RWH structures** | Show nearby structures; benchmark adoption | Census of Water Bodies, MGNREGA geotagged assets, Jal Shakti Abhiyan data |
| 22 | **Costs** | Bill of materials and cost range | CPWD/state Schedule of Rates items for tanks, pipes, filters, excavation |
| 23 | **Rules and incentives** | Bylaw checker and subsidy finder | Machine-readable (or at least current, citable) RWH bylaws and rebates per city/state |
| 24 | **Business registries** (verification) | Verify installers and vendors | Any free official lookup (GST, Udyam), with terms that allow verification use |
| 25 | **Points of interest / addresses** | Address search and geocoding | Free geocoder or OSM-based data for India |

Add needs I have missed (e.g. evaporation for open tanks, temperature, flood-prone areas, waterlogging hotspots).

### For every candidate dataset, collect

- Name, publisher, official URL (landing page **and** direct download/API URL)
- What it contains (variables, units), spatial resolution, temporal resolution, coverage (area and years), latest update date
- **Format** (NetCDF, GeoTIFF/COG, Shapefile, GeoParquet, CSV, API) and approximate size
- **Access:** open download, registration needed, API key, rate limits, manual request
- **Licence**, quoted exactly with a link. Answer: commercial use allowed? Redistribution allowed? Attribution text required? Derivative works allowed? If unclear, say "unclear" and why.
- Known quality issues, gaps or biases (e.g. footprint gaps in rural areas, reanalysis bias in the Western Ghats)
- How others have used it (one or two papers or projects), if quick to find
- **Verification status:** did you open the page or download a sample? When? If you could not verify it, say so clearly

### Scoring (1–5 each, weights in brackets)

Relevance to the need (×3), spatial resolution and coverage (×2), licence suitability for a commercial platform (×3), ease of access/automation (×2), freshness and maintenance (×2), documentation quality (×1). Show the score table and pick a primary and a fallback for each need.

### Constraints

- **Free only.** Mark anything that is "free for research only" or "non-commercial" as unsuitable for production, but keep it as a "research/validation only" option.
- Prefer **official Indian sources** where they exist; use global datasets as fallback or to fill gaps.
- India's international boundaries must be displayed as per the Survey of India. Identify a compliant boundary source and explain how it fits the basemap.
- Do not invent URLs, version numbers or licence terms. If you can't find something, write "not found" and suggest who to ask (e.g. a CGWB regional office, KSCST, a city municipal corporation).
- Note any dataset that needs a formal data request or MoU, with the process.

### Also check existing tools we can learn from (not copy)

Look at existing RWH calculators and platforms: their data sources, features, gaps and whether they publish open data or APIs. Examples to start from: the RWH Advisor by KSCST/UNESCO (rwh-advisor.info), the CGWB and Jal Shakti portals, MIT's rainwater harvesting tool, Rainplan (US marketplace), and recent Smart India Hackathon projects. Summarise what we can do better.

### Output format

1. **Executive summary** (one page): the recommended stack of datasets, with the top 5 risks (licences, coverage, freshness).
2. **Master table:** need → primary dataset → fallback → licence → access → resolution → score.
3. **One YAML block per recommended dataset**, ready to save as `data/catalog/<id>.yaml`:

```yaml
id: imd-gridded-rainfall-0p25
name: IMD Gridded Rainfall (0.25°)
publisher: India Meteorological Department, Pune
need: [1]
landing_url: <verified URL>
access_url: <verified URL or "registration required: steps">
format: NetCDF / binary
spatial_resolution: 0.25°
temporal_resolution: daily
coverage: { area: India, start: 1901, end: <latest> }
licence: { name: <exact>, url: <url>, commercial_use: yes|no|unclear, attribution: "<text>" }
update_frequency: <e.g. yearly>
size_estimate: <e.g. ~3 GB for 1901–present>
quality_notes: <known issues>
pipeline_hint: <how to fetch/transform, e.g. xarray → per-district monthly Parquet>
verified_on: <date>
verified_by: <how: page opened / sample downloaded>
status: primary|fallback|research-only
```

4. **Gaps and plan B:** needs with no good free dataset, and how we can fill them (crowdsourcing from users, partnerships, manual curation of bylaws).
5. **A pipeline plan:** order of ingestion for Phase 1 (calculator MVP) vs later phases, with estimated storage and refresh schedule.
6. **Sources:** every URL you used.
