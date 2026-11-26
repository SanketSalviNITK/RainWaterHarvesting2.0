# Varsha — Free & Open Dataset Research Report (India: Maharashtra & Karnataka → Pan-India)

- **Prepared:** 2026-11-26
- **Scope:** 25 core data needs + 3 added environmental/hazard needs (28 total), prioritized for **Maharashtra & Karnataka** first and scalable to **all of India**.
- **Commercial-Use Rule:** Every recommended `primary` and `fallback` dataset is **free of licensing fees** and checked for **commercial-platform compatibility**. High-value datasets restricted to non-commercial/research use (e.g., IMD 0.25° gridded rainfall without MoU, Open-Meteo free tier, DevDataLab SHRUG, ISRO Bhuvan, GLEAM, CGIAR-CSI PET, EOX Cloudless, Esri World Imagery) are explicitly quarantined as `research-only` or excluded.
- **Machine-Readable Catalog:** All 33 verified dataset records live in [`data/catalog/`](../../data/catalog/).

---

## 1. Executive Summary

### Recommended Production Dataset Stack

Varsha can launch Phases 0–4 across Maharashtra, Karnataka, and pan-India on a **100% free-to-license, commercial-safe open data stack** combining official Indian government open datasets (under **GODL-India** and the **DST 2021 Geospatial Guidelines**) with global public-domain / CC-BY-4.0 earth-observation archives:

- **Climate & Hydrology:** **CHIRPS v3.0** (`0.05°`, CC0) for daily 40+ year simulation; **IMD 1971–2020 Normals via `data.gov.in`** (GODL) + CHIRPS taluk normals for offline PWA calculation; **ERA5-Land Hourly** (Copernicus/CC-BY) + **NASA GPM IMERG** (Public Domain) for rainfall intensity/IDF derivation; **NASA POWER API** + **NOAA GFS** (Public Domain) for yesterday's rain & 7-day monsoon alerts; **NASA NEX-GDDP-CMIP6** (CC0) for 2040 climate projections; **TerraClimate** (CC0) for open-tank/farm-pond evaporation (PET) and temperature.
- **Legally Compliant Maps & Buildings:** **Survey of India** `₹0` administrative shapefiles (`onlinemaps.surveyofindia.gov.in`) + **LGD codes** (`lgdirectory.gov.in`, GODL) composited over self-hosted **PMTiles**; **DataMeet/OpenCity/Bharatlas** municipal wards (BBMP, PMC, BMC); **Overture Maps Buildings** (ODbL) + **Google Open Buildings 2.5D Temporal** (CC-BY-4.0) for auto-detected roofs and 3D building heights; **Census 2011 Houselisting Tables HL-02A/H-03A** for default roof-material priors.
- **Groundwater, Soil, Terrain & Hazards:** **CGWB IN-GRES 2024** (block extraction status), **India-WRIS / NWIC** (GODL — DWLR water levels & quality), **CGWB NAQUIM** (GODL — principal aquifers), **HYSOGs250m** (NASA/ORNL) + **ISRIC SoilGrids 250m** (CC-BY-4.0) for soil infiltration, **Copernicus DEM GLO-30** (30 m COG) for slope/drainage, **ESA WorldCover 10m** (CC-BY-4.0) for campus/land imperviousness, and **EC JRC Global Surface Water** (Copernicus) for waterlogging/flood context.
- **Socioeconomic, Benchmarks & Marketplace:** **WorldPop India 100m** (CC-BY-4.0), **WRI Aqueduct 4.0** (CC-BY-4.0), **First Census of Water Bodies** (GODL), curated **CPWD DSR 2023 + MH PWD SSR + KA KPWD SR** cost tables, curated versioned **RWH Bylaws/Rebates** (MoHUA MBBL 2016, MH UDCPR/PMC, KA BWSSB), **self-hosted Photon/Pelias on OSM + Overture Places + India Post PIN codes**, and manual admin checks on official **GSTN & Udyam** portals for Phase 3 onboarding.

### Top 5 Data & Licensing Risks

| # | Risk | Impact | Mitigation / Action |
|---|---|---|---|
| **1** | **No free, pan-India, sub-meter commercial satellite imagery (Need #11)** | Esri World Imagery, EOX Sentinel-2 Cloudless, and ISRO Bhuvan all prohibit free commercial standalone use. Users cannot inspect tiny roof details over free satellite tiles nationwide. | Make the **vector-first 3D footprint map** (Overture + SOI boundaries + 2.5D heights) the default experience; overlay **OpenAerialMap** (CC-BY-4.0) where available; budget a low-cost commercial tile layer (MapTiler/Bing/Esri) only as an optional Phase 2+ satellite toggle. |
| **2** | **IMD 0.25° gridded daily rainfall commercial restriction (Need #1)** | Standard IMD Pune undertakings forbid third-party redistribution or commercial monetization without written clearance, yet IMD gauges outperform satellites in Western Ghats orography. | Ship **CHIRPS v3.0** (`0.05°`, CC0) in production; use IMD 0.25° strictly for internal validation while requesting formal commercial clearance/MoU from `crs-cmpg@imd.gov.in`. |
| **3** | **Non-commercial / share-alike licence contamination traps** | Popular datasets (**Open-Meteo free tier**, **DevDataLab SHRUG** `CC-BY-NC-SA`, **GLEAM**, **CGIAR-CSI PET**, **ISRO Bhuvan**) forbid commercial use; **ODbL** (OSM/Overture Buildings) requires care around derivative public databases. | Enforce `commercial_use: yes` checks in `data/catalog/` CI; quarantine non-commercial datasets as `research-only`; isolate private user-edited `buildings` records from public ODbL tile pipelines. |
| **4** | **No machine-readable API for Indian bylaws, subsidies, or PWD Schedule of Rates (Needs #22–23)** | Municipal RWH rules, tax rebates (e.g., PMC 5%, BWSSB Sec 72A), and SSR rates live in scattered PDFs and change via gazettes. | Curate versioned JSON tables starting with Maharashtra (UDCPR, PMC, BMC) & Karnataka (BWSSB, BBMP), cite exact official PDFs, display legal disclaimers, and crowdsource updates via GitHub issue forms & local NGOs. |
| **5** | **No free commercial bulk API for GST / Udyam verification (Need #24) & patchy Tier-2/3 ward polygons (Need #7)** | Scraping `services.gst.gov.in` or `udyamregistration.gov.in` violates ToS and fails WAF/CAPTCHA; ward boundaries frequently change (e.g., BBMP 198 → 243 → 225). | Use manual admin verification against official GST/Udyam portals in Phase 3 MVP (audit-logged), then upgrade to API Setu onboarding or ₹0.5–₹5/check KYC APIs at scale. Tag every ward dataset with its delimitation year and fall back to LGD sub-districts/PIN codes outside major cities. |

---

## 2. Master Scoring Table (All 28 Needs)

**Scoring Formula (1–5 per criterion, max score = 65):**
$$\text{Score} = 3(\text{Relevance}) + 2(\text{Resolution/Coverage}) + 3(\text{Commercial Licence}) + 2(\text{Access/Automation}) + 2(\text{Freshness}) + 1(\text{Docs})$$

| # | Need | Primary (Production) | Fallback / Quarantine | Licence (Primary) | Commercial? | Access | Resolution | Score (R/C/L/A/F/D = Total/65) |
|---|---|---|---|---|---|---|---|---|
| 1 | Daily historical rainfall | **CHIRPS v3.0** (`chirps-v3-daily`) | ERA5-Land (`fallback`); IMD 0.25° (`research-only` until MoU) | CC0 / Public Domain | **Yes** | Open HTTPS | 0.05° (~5.5 km), daily | 4/5/5/5/5/5 = **62/65** |
| 2 | Rainfall normals (district/taluk) | **IMD 1971–2020 Normals** (`imd-rainfall-normals-ogd`) | CHIRPS v3.0 zonal normals (`fallback`) | GODL-India | **Yes** | data.gov.in CSV/API | District / Sub-div | 5/4/5/4/4/4 = **58/65** |
| 3 | Rainfall intensity / IDF curves | **ERA5-Land Hourly** (`era5-land-hourly`) | NASA GPM IMERG 30-min (`fallback`); IMD MAUSAM IDF (`research-only`) | Copernicus / CC-BY | **Yes** | Free CDS API key | 0.1° (~9 km), hourly | 4/4/5/4/5/5 = **58/65** |
| 4 | Near-real-time rain & forecast | **NASA POWER API** + **NOAA GFS** (`nasa-power-daily-api`, `noaa-gfs-forecast`) | NASA GPM IMERG Late (`fallback`); Open-Meteo free (`research-only`) | US Public Domain | **Yes** | Open REST / S3 | 0.25°–0.5°, daily/6h | 4/4/5/5/5/5 = **60/65** |
| 5 | Future climate projections | **NASA NEX-GDDP-CMIP6** (`nasa-nex-gddp-cmip6`) | ERA5 historical analogues (`fallback`) | CC0 1.0 | **Yes** | Open AWS S3 / THREDDS | 0.25°, daily (to 2100) | 5/4/5/5/4/5 = **61/65** |
| 6 | Admin boundaries (SOI + LGD) | **Survey of India** + **LGD Codes** (`soi-india-admin-boundaries`, `lgd-india-admin-codes`) | Verified SOI-aligned state GIS (`fallback`) | DST 2021 Guidelines + GODL | **Yes** | Free portal reg + CSV | State → Village | 5/5/5/3/4/4 = **58/65** |
| 7 | Urban ward boundaries | **DataMeet / OpenCity / Bharatlas** (`opencity-datameet-wards-mh-ka`) | KGIS (KA) / LGD ULB + PIN (`fallback`) | CC-BY-4.0 / CC0 / CC-BY-SA* | **Yes*** | Open GitHub / HTTPS | City ward polygons | 5/3/4/4/3/3 = **50/65** |
| 8 | Building footprints | **Overture Maps Buildings** (`overture-maps-buildings`) | Google Open Buildings v3 (`fallback`, CC-BY-4.0) | ODbL v1.0 | **Yes** | Open AWS S3 GeoParquet | Individual roofprints | 5/5/4/5/5/5 = **62/65** |
| 9 | Building height / 3D | **Google Open Buildings 2.5D** (`google-open-buildings-2p5d`) | Overture `height`/`num_floors` (`fallback`) | CC-BY-4.0 / ODbL | **Yes** | GCS / HDX GeoTIFF | 4 m raster (2016–23) | 5/5/5/4/4/4 = **60/65** |
| 10 | Roof material / type | **Census 2011 Houselisting HL-02A/H-03A** (`census-2011-houselisting-roof`) | User visual confirmation in UI (`fallback`) | ORGI / OGD | **Yes** | Direct XLS download | District → Village | 4/5/5/3/1/4 = **49/65** |
| 11 | High-res imagery (display only) | **Vector-first + OpenAerialMap** (`openaerialmap-imagery`) | Paid MapTiler/Esri in Phase 2+; Esri/EOX/Bhuvan (`excluded`) | CC-BY-4.0 | **Yes** | Open TMS / API | 0.05–0.5 m (patchy) | 3/1/5/4/3/4 = **44/65** |
| 12 | Groundwater extraction stage | **CGWB IN-GRES 2024** (`cgwb-ingres-gw-resources`) | WRI Aqueduct 4.0 stress (`fallback`) | MoJS / GODL-aligned† | **Unclear†** | Portal / NWIC request | Block / Taluk | 5/5/3/2/5/4 = **52/65** |
| 13 | Groundwater levels | **India-WRIS DWLR & Manual Wells** (`indiawris-gw-levels-quality`) | CGWB state reports (`fallback`) | GODL-India | **Yes** | Portal / NWIC REST API | 40k+ observation wells | 5/4/5/3/5/3 = **57/65** |
| 14 | Groundwater quality | **India-WRIS GW Quality** (`indiawris-gw-levels-quality`) | CGWB annual quality reports (`fallback`) | GODL-India | **Yes** | Portal / NWIC REST API | Well / Block level | 5/4/5/3/4/3 = **55/65** |
| 15 | Aquifer maps | **CGWB NAQUIM Aquifers** (`cgwb-naquim-aquifers`) | State geology maps (`fallback`) | GODL-India | **Yes** | India-WRIS / data.gov.in | 1:250k / 1:50k | 5/4/5/3/4/4 = **56/65** |
| 16 | Soil texture / HSG / infiltration | **HYSOGs250m** (`hysogs-250m`) | ISRIC SoilGrids 250m (`fallback`, CC-BY-4.0) | NASA Open Data | **Yes** | Earthdata Login / WebDAV | 250 m global COG | 5/4/5/4/3/5 = **57/65** |
| 17 | Elevation (DEM) | **Copernicus DEM GLO-30** (`copernicus-dem-glo30`) | NASADEM 30m (`fallback`, Public Domain) | Copernicus Open | **Yes** | Open AWS S3 COG | 30 m (1 arc-sec) | 5/5/5/5/4/5 = **63/65** |
| 18 | Land use / impervious surfaces | **ESA WorldCover 10m v200** (`esa-worldcover-10m`) | Dynamic World 10m (`fallback`, CC-BY-4.0) | CC-BY-4.0 | **Yes** | Open AWS S3 COG | 10 m | 5/5/5/5/3/5 = **61/65** |
| 19 | Population & households | **WorldPop India 100m** (`worldpop-india-100m`) | GHSL GHS-POP (`fallback`); SHRUG (`research-only`) | CC-BY-4.0 | **Yes** | Open HTTPS GeoTIFF | 100 m | 5/5/5/5/3/5 = **61/65** |
| 20 | Water supply & water stress | **WRI Aqueduct 4.0** (`wri-aqueduct-4`) | JJM IMIS (`fallback`, requires DDWS auth) | CC-BY-4.0 | **Yes** | Open CSV / GeoPackage | Sub-basin (HydroBASINS) | 4/4/5/5/4/5 = **58/65** |
| 21 | Existing water bodies & RWH | **First Census of Water Bodies** (`census-water-bodies-india`) | JSA:CTR / JSJB portal (`fallback`, manual NWM) | GODL-India | **Yes** | data.gov.in CSV | 2.42M+ structures | 5/4/5/4/4/4 = **58/65** |
| 22 | Costs (Schedule of Rates) | **CPWD DSR 2023 + MH SSR + KA KPWD SR** (`cpwd-dsr-state-ssr`) | Marketplace vendor catalogues (Phase 3) | Public Govt Tender Docs | **Yes** | Manual PDF curation | National + State | 5/4/4/2/4/3 = **50/65** |
| 23 | Rules & incentives (Bylaws) | **Curated MBBL + UDCPR/PMC + BWSSB** (`rwh-bylaws-subsidies-india`) | Community-verified gazette PRs | Public Statutory Text | **Yes** | Manual PDF curation | State + ULB | 5/3/5/2/3/3 = **49/65** |
| 24 | Business registries (GST/Udyam) | **Official GSTN & Udyam Portals** (`gst-udyam-official-portals`) | API Setu onboarding / metered KYC API (Phase 3+) | Official Portal ToS | **Manual only** | Web lookup (no free API) | National registries | 5/5/3/1/5/3 = **49/65** |
| 25 | POIs / Addresses / Geocoding | **OSM + Self-Hosted Photon/Pelias** (`osm-photon-selfhosted`) | Overture Places (`CDLA-2.0`) + India Post PINs (`GODL`) | ODbL + Apache-2.0/MIT | **Yes** | Self-hosted container | Street / Landmark / PIN | 5/4/4/4/5/5 = **58/65** |
| **26** *(Added)* | **Evaporation / PET (open tanks & farm ponds)** | **TerraClimate PET** (`terraclimate-pet-temp`) | NASA POWER (`fallback`); GLEAM & CGIAR-CSI (`research-only`) | CC0 1.0 | **Yes** | Open NetCDF / THREDDS | 4 km, monthly | 5/4/5/5/4/5 = **61/65** |
| **27** *(Added)* | **Air temperature / heat context** | **TerraClimate Tmax/Tmin** (`terraclimate-pet-temp`) | NASA POWER T2M (`fallback`) | CC0 1.0 | **Yes** | Open NetCDF / THREDDS | 4 km, monthly | 4/4/5/5/4/5 = **58/65** |
| **28** *(Added)* | **Surface water / flood & waterlogging** | **EC JRC Global Surface Water** (`jrc-global-surface-water`) | Bhuvan Flood Atlas (`research-only`, commercial banned) | Copernicus Open | **Yes** | Open GeoTIFF | 30 m (1984–2021) | 4/4/5/5/3/5 = **56/65** |

*\*Note on Need #7:* Separate CC-BY-SA ward files from CC0/CC-BY files in ETL metadata.
*†Note on Need #12:* CGWB published reports align with Indian open government data norms, but programmatic querying of `ingres.iith.ac.in` APIs requires formal clearance from CGWB/NWIC.

---

## 3. Survey of India Boundary Compliance Strategy

Displaying India's external international boundaries accurately per the **Survey of India (SOI)** is a strict legal requirement in India. Standard global OSM / Protomaps extracts do **not** satisfy SOI external boundaries in Jammu & Kashmir, Ladakh, and Arunachal Pradesh.

### How SOI Boundaries Fit Into Our MapLibre + PMTiles Basemap
1. **Acquire Official Polygons:** Download the `₹0` 1:1M / administrative boundary shapefiles from [`onlinemaps.surveyofindia.gov.in`](https://onlinemaps.surveyofindia.gov.in/) (permitted for commercial applications under the DST February 2021 Geospatial Guidelines).
2. **Join Official IDs:** Harmonize attributes with **LGD codes** (`lgdirectory.gov.in`) in `data/pipelines/soi-boundaries/`.
3. **Suppress Global Boundary Lines:** In our MapLibre style (`packages/map-kit`), explicitly filter out / hide `boundaries` (`kind=country`, `disputed`) layers from the global OSM/Protomaps vector basemap.
4. **Composite SOI Layer on Top:** Serve a dedicated, versioned `india-soi-boundaries.pmtiles` layer rendered above the base roads/landcover layers so all international, state, and district lines strictly follow Survey of India geometry at every zoom level.
5. **Document Audit Proof:** Store boundary version IDs, download dates, and visual audit sign-off screenshots in `docs/legal/map-boundary-compliance.md`.

---

## 4. Existing RWH Tools We Can Learn From (Not Copy)

| Tool / Initiative | Data Sources & Capabilities | Strengths | Gaps & What Varsha Will Do Better |
|---|---|---|---|
| **RWH Advisor — KSCST & UNESCO** (`rwh-advisor.info`) | Backed by IISc/KSCST research and IMD/KSDMC rainfall. Step-by-step DIY wizard (state/district/taluk, roof type/area, floors, occupants) → tank size, cost/material breakdown, and local contractor/supplier directory. | Trusted Indian scientific methodology; proven local vendor directory concept; tailored to Indian building types. | Form-only UX (no map roof detection, no 3D digital twin or daily rain simulation); no live multi-quote marketplace bidding or verified completion reviews; does not publish open APIs or machine-readable calculation provenance. |
| **CGWB & Jal Shakti Portals** (`ingres.iith.ac.in`, `indiawris.gov.in`, `jsjb.mowr.gov.in`) | Official national groundwater extraction assessments, piezometer levels, aquifer maps (NAQUIM), and Catch-the-Rain tracking dashboards. | Authoritative hydrogeological ground truth across India. | Built for planners/engineers rather than homeowners; steep learning curve; no rooftop calculator + 3D visualization + installer hiring workflow; fragmented across multiple portals. |
| **MIT Rooftop RWH Tool** (Eltahir Research Group, MIT CEE) | Climate-driven rooftop collection, storage tank sizing, and household reliability simulation. | Strong hydrological water-balance rigor (rainfall variability vs. tank reliability curves). | Academic/research focus; lacks Indian municipal bylaws, groundwater-stress-aware recharge recommendations, local INR costs, or local contractor marketplace. |
| **Rainplan** (`myrainplan.com`, US) | Address lookup → matches property against 1,400+ local stormwater rebates/incentives → automates paperwork → connects to vetted contractors. | Best-in-class **incentive-to-contractor conversion funnel**; proves homeowners act when rebates + vetted installers are combined. | US-only; focused on stormwater rebates rather than monsoon daily-balance water security, rural farm ponds, or 3D interactive simulation. |
| **Smart India Hackathon (SIH) Projects** (e.g., *RWHConnect*, *JenaDhara*) | Often combine Google Maps + YOLO/OpenCV roof detection + rainfall APIs + basic ROI/compliance reports for CGWB problem statements. | Validate citizen appetite for automated rooftop area estimation and instant compliance checks. | Typically rely on paid Google Maps / non-commercial free tiers that break at production scale; hardcode formulas inside frontend code without worked engineering verification or DPDP/RLS security; lack real verified installer workflows. |

**Varsha's Differentiation:** Combine **KSCST/CGWB scientific credibility**, **MIT-grade daily water-balance explainability** (`"How was this calculated?"` in pure unit-tested `@varsha/rwh-engine`), **Rainplan's bylaw/rebate-to-verified-contractor marketplace**, and a **mobile-friendly 3D digital twin + 2D offline PWA** built on legally compliant, zero-fee commercial open data.

---

## 5. Gaps, Plan B, and Institutional Outreach / MoUs

| Need | Gap Identified | Plan B (Practical Engineering Solution) | Who to Contact (MoU / Request) |
|---|---|---|---|
| **#1 Daily Rainfall** | IMD 0.25° gridded data is gold standard for Western Ghats orography, but commercial redistribution requires written clearance. | Launch with **CHIRPS v3.0** (`0.05°`, CC0) + validate Western Ghats bias factors against IMD; upgrade seamlessly once MoU is signed. | **Head, Climate Research & Services, IMD Pune** (`crs-cmpg@imd.gov.in`) |
| **#3 Sub-hourly IDF Curves** | No free open machine-readable city IDF API for India; ERA5-Land hourly smooths 15-min cloudburst peaks. | Derive 1h–24h GEV curves from **ERA5-Land + GPM IMERG**, calibrated with published CPHEEO / IMD MAUSAM city coefficients for Pune, Mumbai, Bengaluru, etc. | **IMD Hydromet Division** / **KSCST (IISc Bengaluru)** |
| **#7 Tier-2/3 Urban Wards** | Open ward GeoJSONs exist for Bengaluru, Pune, Mumbai, but many smaller ULBs lack updated polygons. | Ship verified wards for MH/KA metros first; fall back cleanly to **LGD ULB / sub-district + PIN code** polygons elsewhere; accept community PRs. | State GIS cells (**KGIS Karnataka**, **MRSAC Maharashtra**) & municipal GIS offices |
| **#11 High-Res Imagery** | Zero free pan-India sub-meter commercial satellite tile providers. | Default to crisp **3D vector footprints + SOI basemap**; show **OpenAerialMap** where available; let users upload a terrace photo or measure roof dims; add paid commercial satellite toggle only in Phase 2+ once revenue funds it. | MapTiler / Esri / Bing (only when commercial budget approved) |
| **#12 CGWB Block API** | `ingres.iith.ac.in` lacks an open public developer API with clear commercial scraping rights. | Ingest official published annual CGWB block assessment PDFs/tables and join to SOI/LGD polygons while seeking formal API access. | **CGWB Helpdesk / National Water Informatics Centre (NWIC)** |
| **#22–23 Costs & Bylaws** | CPWD DSR, state SSRs, municipal bylaws, and tax rebates are published only as PDFs. | Maintain versioned JSON tables in-repo with exact document URLs and effective dates, starting with **Maharashtra (UDCPR/PMC/BMC)** and **Karnataka (BWSSB/BBMP)**; enrich costs from live Phase 3 marketplace quotes. | **PMC / BMC / BWSSB** & local RWH NGOs (e.g., Biome Environmental Trust, ACWADAM) |
| **#24 GST & Udyam Verification** | No free unauthenticated bulk REST API for startups. | Manual admin verification on `services.gst.gov.in` & `udyamregistration.gov.in` during Phase 3 MVP (audit-logged); apply for **API Setu** or integrate metered GSP API (~₹1–₹5/check) once volume > 50 businesses/month. | **MeitY API Setu** (`apisetu.gov.in`) onboarding team |

---

## 6. Phased Ingestion Pipeline Plan

| Phase | Datasets to Ingest (Order of Priority) | Target Region | Est. Storage (Processed) | Refresh Schedule |
|---|---|---|---|---|
| **Phase 1 — Calculator MVP & Offline PWA** | 1. `soi-india-admin-boundaries` + `lgd-india-admin-codes`<br>2. `imd-rainfall-normals-ogd` + `chirps-v3-daily` (normals + dry/normal/wet years)<br>3. `india-post-pincodes` (offline lookup)<br>4. `cgwb-ingres-gw-resources` + `indiawris-gw-levels-quality` + `cgwb-naquim-aquifers`<br>5. `hysogs-250m` + `soilgrids-250m`<br>6. `census-2011-houselisting-roof`<br>7. `cpwd-dsr-state-ssr` + `rwh-bylaws-subsidies-india` | Maharashtra & Karnataka → All India | **~1.5 GB** (Parquet/COG + ~15 MB PMTiles + < 1 MB offline PWA JSON) | Annual (rainfall, CGWB, SSR); Quarterly (LGD, WRIS levels, bylaws) |
| **Phase 2 — 3D Twin & Rain Simulation** | 1. `overture-maps-buildings` + `google-open-buildings-2p5d`<br>2. `era5-land-hourly` (IDF curves for gutter/first-flush sizing)<br>3. `copernicus-dem-glo30` + `esa-worldcover-10m`<br>4. `terraclimate-pet-temp` + `jrc-global-surface-water`<br>5. `osm-photon-selfhosted` + `overture-maps-places`<br>6. `openaerialmap-imagery` (opportunistic overlay) | MH & KA metros first → All India | **~12–18 GB** (MH+KA PMTiles & COGs + self-hosted geocoder index; ~45 GB pan-India) | Monthly (Overture, OSM geocoder); Annual (TerraClimate, ERA5) |
| **Phase 3 — Marketplace & Municipal Wards** | 1. `opencity-datameet-wards-mh-ka` (BBMP, PMC, BMC + top ULBs)<br>2. `gst-udyam-official-portals` (manual admin verification workflow)<br>3. Live vendor `catalogue_items` supplementing SSR benchmarks | MH & KA cities → Pan-India | **< 200 MB** | On delimitation / real-time marketplace updates |
| **Phase 4 — Ecosystem, Climate & Alerts** | 1. `nasa-power-daily-api` + `noaa-gfs-forecast` (+ `nasa-gpm-imerg` fallback)<br>2. `nasa-nex-gddp-cmip6` (2040 SSP2-4.5 & SSP5-8.5 deltas)<br>3. `worldpop-india-100m` + `wri-aqueduct-4` + `census-water-bodies-india` | All India | **~2.5 GB** | Daily/6-hourly (POWER/GFS alerts); Static/Multi-year (CMIP6, WorldPop, Aqueduct) |

---

## 7. Verified Sources (Checked 2026-11-26)

- **Rainfall & Climate:**
  - UCSB CHC CHIRPS v3.0: https://www.chc.ucsb.edu/data/chirps3 | https://data.chc.ucsb.edu/products/CHIRPS/v3.0/
  - IMD Pune CRS: https://www.imdpune.gov.in/ | Data.gov.in: https://data.gov.in
  - Copernicus CDS (ERA5 / ERA5-Land): https://cds.climate.copernicus.eu/
  - NASA POWER API: https://power.larc.nasa.gov/docs/ | NASA GPM IMERG: https://gpm.nasa.gov/data/imerg
  - NOAA GFS AWS S3: https://registry.opendata.aws/noaa-gfs-bdp-pds/ | https://noaa-gfs-bdp-pds.s3.amazonaws.com/index.html
  - NASA NEX-GDDP-CMIP6: https://registry.opendata.aws/nex-gddp-cmip6/ | https://ds.nccs.nasa.gov/thredds/catalog/AMES/NEX/GDDP-CMIP6/catalog.html
  - Open-Meteo Terms: https://open-meteo.com/en/terms
  - TerraClimate: https://www.climatologylab.org/terraclimate.html
- **Boundaries, Buildings, Imagery & Geocoding:**
  - Survey of India Online Maps: https://onlinemaps.surveyofindia.gov.in/ | https://www.surveyofindia.gov.in/
  - Local Government Directory (LGD): https://lgdirectory.gov.in/ | https://lgdirectory.gov.in/downloadDirectory.do
  - DataMeet Municipal Spatial Data: https://projects.datameet.org/Municipal_Spatial_Data/ | https://github.com/datameet/Pune_wards
  - Overture Maps Foundation: https://overturemaps.org/ | https://docs.overturemaps.org/attribution/
  - Google Open Buildings v3 & 2.5D Temporal: https://sites.research.google/open-buildings/ | https://sites.research.google/gr/open-buildings-temporal/
  - Microsoft Global ML Building Footprints: https://github.com/microsoft/GlobalMLBuildingFootprints
  - Census of India 2011 (ORGI): https://censusindia.gov.in/
  - OpenAerialMap: https://openaerialmap.org/
  - OpenStreetMap / Nominatim / Pelias: https://www.openstreetmap.org/copyright | https://pelias.io/
- **Groundwater, Soil, Terrain, Land Cover & Surface Water:**
  - CGWB IN-GRES: https://ingres.iith.ac.in/
  - India-WRIS / NWIC: https://indiawris.gov.in/ | https://indiawris.gov.in/wris/#/geoSpatialData
  - ORNL DAAC HYSOGs250m: https://doi.org/10.3334/ORNLDAAC/1566
  - ISRIC SoilGrids 250m: https://www.soilgrids.org/ | https://files.isric.org/soilgrids/latest/data/
  - Copernicus DEM GLO-30: https://registry.opendata.aws/copernicus-dem/ | NASADEM: https://lpdaac.usgs.gov/products/nasadem_hgtv001/
  - ESA WorldCover 10m: https://esa-worldcover.org/ | Dynamic World: https://dynamicworld.app/
  - EC JRC Global Surface Water: https://global-surface-water.appspot.com/
- **Socioeconomic, Costs, Bylaws, Verification & Tools:**
  - WorldPop: https://www.worldpop.org/ | EC JRC GHSL: https://human-settlement.emergency.copernicus.eu/ | DevDataLab SHRUG: https://www.devdatalab.org/shrug
  - WRI Aqueduct 4.0: https://www.wri.org/aqueduct | Jal Jeevan Mission IMIS: https://ejalshakti.gov.in/
  - CPWD DSR: https://cpwd.gov.in/ | Maharashtra PWD: https://pwd.maharashtra.gov.in/
  - MoHUA MBBL 2016: https://mohua.gov.in/site/page/model-building-bye-laws.php | Pune PMC: https://www.pmc.gov.in/
  - GST Portal: https://services.gst.gov.in/ | Udyam: https://udyamregistration.gov.in/ | API Setu: https://apisetu.gov.in/
  - Benchmark Tools: KSCST (`kscst.org.in` / `rwh-advisor.info`), Rainplan (`https://www.myrainplan.com/`), MIT Eltahir Research Group.
