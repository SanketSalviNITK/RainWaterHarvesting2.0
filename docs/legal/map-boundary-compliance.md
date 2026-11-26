# India External Map Boundary Compliance Note

- **Last Reviewed:** 2026-11-26
- **Policy Requirement:** All maps rendered in Varsha (`apps/web`, `apps/admin`, `apps/business`) displaying India's international boundaries must strictly conform to the official external boundaries authenticated by the **Survey of India (SOI)**.

## Approved Boundary Stack

1. **Authoritative Boundary Source:** Survey of India Administrative Boundary Shapefiles (`data/catalog/soi-india-admin-boundaries.yaml`), downloaded from `https://onlinemaps.surveyofindia.gov.in/` under the DST Geospatial Data Guidelines (Feb 2021).
2. **Code Crosswalk:** Local Government Directory (`data/catalog/lgd-india-admin-codes.yaml`) from `https://lgdirectory.gov.in/` (GODL-India).
3. **Basemap Integration (`packages/map-kit`):**
   - Base global vector tiles (OSM / Protomaps PMTiles) **must have all international boundary and disputed-border line layers stripped or disabled** in the MapLibre GL style.
   - Our self-hosted `india-soi-boundaries.pmtiles` layer is composited on top at all zoom levels.

## Pre-Release Sign-Off Checklist (Phase 1 Gate)

- [ ] Official SOI shapefile downloaded and checksum logged in `data/catalog/soi-india-admin-boundaries.yaml`
- [ ] Global OSM international borders verified hidden in `packages/map-kit` style JSON
- [ ] Visual inspection screenshots archived for Jammu & Kashmir, Ladakh, Arunachal Pradesh, and island territories (Andaman & Nicobar, Lakshadweep)
- [ ] Attribution displayed cleanly on the map widget: *"Administrative boundaries: Survey of India, Govt. of India."*
