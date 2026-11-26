# ADR-0002: Map Engine — MapLibre GL JS, deck.gl, and Self-Hosted PMTiles

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

Varsha requires an interactive 2D/3D city map across India that loads under 3 seconds on mid-range Android devices over 4G, supports 3D building extrusions, roof-outline vertex editing, ward-level impact overlays, zero surprise per-request billing at citizen scale, and **strict compliance with Survey of India external boundary representation**.

## Decision

Use **MapLibre GL JS** (open-source BSD-3-Clause) paired with **deck.gl** (for high-density impact/overlay layers) and **PMTiles** (single-file cloud-native vector tile archives served over HTTP range requests from object storage/CDN).

### India Boundary Compliance Strategy
Standard global OSM/Protomaps vector extracts do not guarantee Survey of India external boundary alignment. Therefore:
1. We will strip or suppress international boundary line layers from the base global PMTiles build.
2. We will composite a dedicated, versioned **India external boundary & state/district vector layer** derived from official Survey of India / Bhuvan-aligned open datasets, catalogued in `data/catalog/` and documented in `docs/legal/`.
3. The exact basemap and boundary sources, licences, and verification screenshots must be audited in `docs/legal/` before public launch.

## Alternatives Considered

1. **Mapbox GL JS:** Proprietary licence since v2 and per-map-load pricing that scales poorly for a public-interest Indian platform; also harder to guarantee custom boundary overrides without enterprise agreements.
2. **Google Maps Platform:** High per-request cost for geocoding and dynamic maps, limited custom vector tile/3D extrusion flexibility, and restrictive caching terms for offline PWA use.
3. **Leaflet:** Lightweight for 2D, but lacks WebGL vector-tile performance, smooth pitch/bearing 3D building extrusions, and deck.gl integration.

## Consequences

- **Positive:** Zero per-tile API fees; fully open-source rendering stack; offline/regional PMTiles caching possible; full control over Survey of India external boundaries.
- **Negative / Risks:** We own tile generation/hosting via `data/pipelines/` and must keep building footprints (e.g., Overture Maps / OpenStreetMap / Google Open Buildings) and geocoding (e.g., self-hosted Pelias/Photon or Nominatim with caching) refreshed.
- **Revisit trigger:** If geocoding accuracy for Indian informal addresses proves insufficient with open geocoders, evaluate a hybrid geocoder abstraction behind `apps/web/lib/` while keeping MapLibre + PMTiles for map rendering.
