# Varsha RWH Calculation Specifications & Authentic Citations

> Every formula implemented in [`packages/rwh-engine`](../../packages/rwh-engine/) is documented here with its **primary authentic source** and verified against **hand-worked numerical benchmarks** in automated unit tests.

---

## 1. Authoritative Primary Sources

| Citation ID | Source Document / Standard | Publisher / Author | Verified Reference |
|---|---|---|---|
| **IS-15797** | *IS 15797:2008 — Roof-Top Rainwater Harvesting — Guidelines* | Bureau of Indian Standards (BIS) | Volumetric runoff, horizontal plan-area rule, runoff coefficients, first-flush diversion (1–2 mm), graded pit media, Rational peak discharge |
| **KSCST-TW** | *KSCST: RWH Tank and Well Sizes* (11 pp., signed *AR Shivakumar PI RWH*) | Karnataka State Council for Science & Technology (KSCST), IISc Bengaluru | `https://www.kscst.org.in/rwh_files/pdf/RWH_Tank_and_Well_Sizes.pdf` |
| **BWSSB-72A** | *Bangalore Water Supply and Sewerage (Amendment) Act, 2009 — Section 72A & BWSSB RWH Guidelines* | BWSSB / Govt. of Karnataka (hosted by KSCST) | `https://www.kscst.org.in/rwh_files/pdf/BWSSB_RWH_Act.pdf` |
| **KSCST-2020** | *Rainwater Harvesting Brochure (Aug 2020, English)* | KSCST RWH Cell, IISc Bengaluru | `https://www.kscst.org.in/rwh_files/RWH_brochure_Aug2020_Eng.pdf` |
| **CGWB-AR** | *Manual on Artificial Recharge of Ground Water* | Central Ground Water Board (CGWB), Ministry of Jal Shakti | Recharge pit/trench dimensions, media porosity (`0.30–0.40`), vadose depth clearance, groundwater stress categories |
| **CPHEEO-WS** | *Manual on Water Supply and Treatment* & *IS 1172:1993* | MoHUA / BIS | Domestic demand norms: 135 LPCD (urban sewered), 55 LPCD (rural JJM), 45 LPCD (non-potable reuse) |
| **APPROPEDIA-WB** | *Sizing a Rainwater Tank based on Climatological and Usage Data* (`rainwatercalcs`, *To Catch the Rain*) | Lonny Grafman / Appropedia (archived in project Drive) | 2-year cyclic monthly tank mass-balance & steady-state attrition check |
| **UDCPR-MH** | *Unified Development Control and Promotion Regulations (UDCPR 2020)* & *PMC Property Tax Rebate Circular* | Govt. of Maharashtra / Pune Municipal Corporation | Mandatory RWH for plots $\ge 300\text{ m}^2$; 5% PMC general property tax rebate |
| **CEA-CO2** | *CO₂ Baseline Database for the Indian Power Sector (User Guide v19/v20)* | Central Electricity Authority (CEA), Ministry of Power | Grid emission factor `0.727 kg CO₂/kWh` applied to avoided municipal/borewell pumping energy |
| **SOR-IND** | *CPWD Delhi Schedule of Rates (DSR 2023)*, *Maharashtra PWD SSR*, *Karnataka KPWD Common SR* | CPWD / State PWDs | Indicative BOM unit rate bands (INR) |

---

## 2. Core Engineering Equations

### 2.1 Rooftop Harvest Yield (`IS-15797`, `KSCST-2020`)

Always use the **horizontal projected plan area** $A$ ($\text{m}^2$) of the roof—never the sloped surface area (`IS-15797`, `KSCST-TW`). Since $1\text{ mm}$ of rain over $1\text{ m}^2$ equals $1\text{ litre}$:

$$V_{\text{gross}} = A \times R \times C$$

Accounting for **first-flush diversion** ($d_{\text{ff}}$ in mm per qualifying rain event, typically $1.0\text{–}2.0\text{ mm}$ per `IS-15797` for $N_{\text{events}}$ wet days/storms):

$$V_{\text{ff}} = \min\!\big(V_{\text{gross}},\; A \times d_{\text{ff}} \times N_{\text{events}}\big)$$
$$V_{\text{net}} = V_{\text{gross}} - V_{\text{ff}}$$

**Runoff Coefficients ($C$) per `IS-15797` & `KSCST`:**

| Surface / Roof Type | Default $C$ | Cited Range | Citation |
|---|---:|---|---|
| Flat RCC / Concrete (`flat_rcc`) | `0.85` | `0.80–0.90` | `IS-15797`, `KSCST` |
| Metal / GI Sheet (`metal_sheet`) | `0.90` | `0.85–0.95` | `IS-15797` |
| Sloped Clay / Mangalore Tile (`sloped_tile`) | `0.80` | `0.75–0.85` | `IS-15797` |
| Asbestos / Fibre Sheet (`asbestos_other`) | `0.75` | `0.70–0.80` | `IS-15797` |
| Paved Open Area / Courtyard (`paved_open`) | `0.70` | `0.60–0.80` | `IS-15797`, `CGWB-AR` |

**First-Flush Diverter Sizing (`IS-15797`):**
- Recommended chamber/standpipe diversion volume per rain spell:
  $$V_{\text{diverter}} = A \times d_{\text{ff}} \quad (\text{default } d_{\text{ff}} = 1.0\text{ mm} \implies 100\text{ L per } 100\text{ m}^2;\text{ minimum pipe flush } 25\text{ L per } 100\text{ m}^2)$$

---

### 2.2 Peak Runoff Rate & Downpipe Sizing (`IS-15797`, `CGWB-AR`)

Using the **Rational Method** with design rainfall intensity $i$ ($\text{mm/hr}$, e.g. 15-min/1-hr design storm; typical Indian urban benchmark $50\text{–}100\text{ mm/hr}$):

$$Q_{\text{peak}}\;(\text{L/s}) = \frac{C \times i \times A}{3600}$$

Standard uPVC rainwater downpipe nominal diameters (`IS-15797` / NBC Part 9 Plumbing):
- `75 mm` (3"): up to `40 m²` roof per pipe (or $Q_{\text{peak}} \le 1.0\text{ L/s}$)
- `110 mm` (4"): up to `100 m²` roof per pipe (or $Q_{\text{peak}} \le 2.5\text{ L/s}$)
- `160 mm` (6"): up to `250 m²` roof per pipe (or $Q_{\text{peak}} \le 6.0\text{ L/s}$)
- Count of downpipes: $N_{\text{pipes}} = \max\!\big(1,\; \lceil A / A_{\text{max\_per\_pipe}} \rceil\big)$.

---

### 2.3 Two-Year Cyclic Tank Water Balance & Reliability (`APPROPEDIA-WB`, `CPHEEO-WS`)

Adapted directly from the project's `rainwatercalcs` spreadsheet (`Appropedia / To Catch the Rain`) and standard mass-balance hydrology:

- **Default Household Water Demand (`CPHEEO-WS`, `IS 1172:1993`):**
  - Full domestic urban standard: `135 LPCD` (matches 2015 KSCST RWH Advisor default)
  - Non-potable RWH reuse target (flushing, washing, gardening): `45 LPCD`
  - Rural JJM standard: `55 LPCD`
- **Step-by-Step Mass Balance** (for monthly $t \in \{1\dots 12\}$ run across **2 consecutive years** to detect multi-year attrition, or daily $t \in \{1\dots 365\}$):
  $$V_{\text{raw},t} = V_{t-1} + I_t - D_t$$
  $$\text{Overflow}_t = \max(0,\; V_{\text{raw},t} - S)$$
  $$\text{Deficit}_t = \max(0,\; -V_{\text{raw},t})$$
  $$V_t = \min\!\big(S,\; \max(0,\; V_{\text{raw},t})\big)$$
  where $S$ is tank capacity (L), $I_t$ is net harvest inflow (L), and $D_t$ is water demand (L).
- **Sustainability & Reliability Metrics:**
  - **Attrition Flag (`APPROPEDIA-WB`):** `true` if $V_{\text{Year 2, end}} < V_{\text{Year 1, end}}$ (demand exceeds sustainable inflow over the cycle).
  - **Time Reliability (%):** $\frac{\text{periods with Deficit}_t = 0}{\text{total periods}} \times 100$
  - **Volumetric Reliability (%):** $\frac{\sum (D_t - \text{Deficit}_t)}{\sum D_t} \times 100$

---

### 2.4 KSCST / Dr. A.R. Shivakumar Tank & Recharge Well Dimensions (`KSCST-TW`, `BWSSB-72A`)

1. **BWSSB Section 72A Stipulated Minimum Capacity (`BWSSB-72A`, `KSCST-TW`):**
   $$X\;(\text{litres}) = (A_{\text{roof, m}^2} \times 20) + (A_{\text{paved, m}^2} \times 10)$$
   (In imperial sq.ft, $1\text{ m}^2 = 10.76391\text{ ft}^2$, rounded to the nearest `100 L` in Dr. Shivakumar's lookup tables.)
2. **Hollow Precast RCC Ring Recharge Well Depth (`KSCST-TW`, `BWSSB-72A`):**
   For an **unfilled** precast RCC ring well of inner diameter $d$ ($\text{m}$, standard Indian rings: `0.9 m / 3 ft`, `1.0 m`, `1.2 m / 4 ft`, `1.5 m / 5 ft`):
   $$h_{\text{calc}}\;(\text{m}) = \frac{V_{\text{req}} / 1000}{\pi (d/2)^2}$$
   **Mandatory KSCST / BWSSB Minimum Depth Rule (`KSCST-TW`, `BWSSB-72A`):**
   $$h_{\text{design}} = \max(3.0\text{ m},\; h_{\text{calc}}) \quad (\text{minimum } 10\text{ ft / } 3\text{ m})$$
   *(Cells below `3.0 m` / `10 ft` are highlighted in red in `RWH_Tank_and_Well_Sizes.pdf` as requiring the `3.0 m` minimum depth.)*
3. **Rectangular Masonry/RCC Sump Dimensions (`KSCST-TW` pages 9–11):**
   $$V_{\text{sump}}\;(\text{litres}) = L_{\text{m}} \times W_{\text{m}} \times D_{\text{m}} \times 1000 \quad (\text{or } L_{\text{ft}} \times W_{\text{ft}} \times D_{\text{ft}} \times 28.31685)$$
4. **CGWB Media-Filled Recharge Pit / Trench (`CGWB-AR`):**
   When backfilled with graded boulders (`50–150 mm`), gravel (`5–10 mm`), and coarse sand (`1.5–2 mm`) having void porosity $n \in [0.30, 0.40]$ (default `0.35`):
   $$V_{\text{excavation}}\;(\text{m}^3) = \frac{V_{\text{storm}}\;(\text{m}^3) - V_{\text{infiltrated during storm}}}{n}$$
   where soil infiltration rate $f$ ($\text{mm/hr}$) comes from USDA Hydrologic Soil Groups (`HYSOGs250m`):
   - Group A (Sandy / high permeability): `25 mm/hr`
   - Group B (Loamy / moderate): `12 mm/hr`
   - Group C (Sandy clay loam / slow): `4 mm/hr`
   - Group D (Heavy clay / black cotton / very slow): `1.5 mm/hr`

---

### 2.5 Groundwater-Stress & Hydrogeological Safety Advice (`BWSSB-72A`, `CGWB-AR`)

| Condition | Recommended Strategy | Mandatory Engineering Safety Warning |
|---|---|---|
| Post-monsoon depth to water table `< 3.0 m` OR waterlogging zone OR shallow hard rock (`< 2 m`) | **`store`** (surface tank / shallow sump) | **Do NOT attempt ground recharge** (`BWSSB-72A`: high water table / shallow hard rock causes waterlogging & structural dampness). |
| Groundwater quality contaminated (arsenic/fluoride/nitrate/salinity > BIS IS 10500) | **`store`** (or recharge only with hydrogeologist clearance) | Warn user that recharging into contaminated or saline aquifers requires specialist review. |
| CGWB block = `over_exploited` or `critical` (and safe vadose depth $\ge 3.0\text{ m}$) | **`both`** (prioritize recharge well + storage sump) | High groundwater stress: recharge pit/well strongly recommended alongside storage. |
| CGWB block = `semi_critical` (and safe vadose depth $\ge 3.0\text{ m}$) | **`both`** | Combined storage for daily savings + overflow to recharge well. |
| CGWB block = `safe` | **`store`** (with optional overflow recharge) | Direct reuse maximizes water-bill savings. |
| **Always (Universal Safety Rule, `BWSSB-72A`)** | — | **Never route filtered rooftop water directly into a live borewell.** Use an open recharge well beside the borewell. |

---

### 2.6 Statutory Bylaws & Rebates (`BWSSB-72A`, `UDCPR-MH`)

- **Karnataka — Bengaluru (BWSSB Act Section 72A, 2009):**
  - Existing building (pre-2009): mandatory if plot $\ge 2{,}400\text{ sq.ft}$ ($222.97\text{ m}^2$).
  - New building (post-2009): mandatory if plot $\ge 1{,}200\text{ sq.ft}$ ($111.48\text{ m}^2$).
  - Required capacity: $X = 20 \cdot A_{\text{roof, m}^2} + 10 \cdot A_{\text{paved, m}^2}$ litres.
- **Maharashtra — UDCPR 2020 & Pune PMC:**
  - Mandatory for new/rebuilt buildings on plots $\ge 300\text{ m}^2$.
  - **Pune Municipal Corporation (PMC) Rebate:** **5% rebate** on General Property Tax for operational RWH systems (cumulative up to 10% with additional eco-measures like solar/composting).

---

### 2.7 Economics, Payback & CO₂ Avoided (`SOR-IND`, `CEA-CO2`)

- **Indicative BOM Cost Range (INR):** Sum of component line items (first-flush diverter, inline/PopUp or sand-gravel filter, uPVC conveyance piping, storage tank/sump, recharge well/pit excavation & rings, civil/plumbing installation) with `min` (`-15%`), `mid`, and `max` (`+20%`) bands benchmarked to CPWD DSR 2023 / MH SSR / KA KPWD SR.
- **Annual Monetary Savings (INR/yr):**
  $$\text{Savings}_{\text{yr}} = \frac{V_{\text{utilized, L}}}{1000} \times \text{Tariff}_{\text{INR/kL}} + \text{Rebate}_{\text{annual}}$$
- **Simple Payback Period (years):**
  $$\text{Payback} = \frac{\text{CapEx}_{\text{mid}} - \text{CapitalSubsidy}}{\max(1,\; \text{Savings}_{\text{yr}} - \text{AnnualO\&M})}$$
- **Avoided CO₂ (`CEA-CO2`):**
  $$\text{CO}_{2,\text{kg/yr}} = \frac{V_{\text{utilized, L}}}{1000} \times E_{\text{water}} \times 0.727$$
  using default urban water pumping/supply energy intensity $E_{\text{water}} = 1.0\text{ kWh/kL}$ and CEA grid factor `0.727 kg CO₂/kWh`.

---

## 3. Hand-Worked Verification Benchmarks (Asserted in Unit Tests)

### Benchmark A — KSCST Bengaluru `40' × 60'` Official Brochure & Tank/Well Table (`KSCST-2020`, `KSCST-TW`)
- **Inputs:** Plot = `400 m²`, Roof = `300 m²`, Paved Open = `100 m²` (from `RWH_Tank_and_Well_Sizes.pdf`, p. 5).
- **Expected BWSSB/KSCST Capacity:** $300 \times 20 + 100 \times 10 = \mathbf{7{,}000\text{ L}}$.
- **Expected Ring Well Depths (`h = V / (π r²)`):**
  - `1.0 m` dia: $7.0 / (\pi \times 0.25) = \mathbf{8.9\text{ m}}$ (PDF p. 5 shows `8.9`)
  - `1.2 m` dia: $7.0 / (\pi \times 0.36) = \mathbf{6.2\text{ m}}$ (PDF p. 5 shows `6.2`)
  - `1.5 m` dia: $7.0 / (\pi \times 0.5625) = 3.96\text{ m} \approx \mathbf{4.0\text{ m}}$ *(PDF p. 5 prints `3.9`; exact cylinder math `4.0 m` guarantees full `7,000 L`)*
- **Minimum Depth Enforcement (`KSCST-TW` p. 5 red cells):** Plot `400 m²`, Roof `100 m²`, Open `300 m²` → `5,000 L` → `1.5 m` dia raw depth = `2.83 m` (`2.8` in red) → enforced design depth = **`3.0 m`**.
- **Brochure Gross Potential (`KSCST-2020` p. 2):** `2,400 sq.ft (222.97 m²)` × `1,000 mm` × `C = 1.0` = **`222,967 L`** (~`2,23,000 L` printed in brochure).

### Benchmark B — Drive `rainwatercalcs` 2-Year SI Tank Balance (`APPROPEDIA-WB`)
- **Inputs (exact values from `rainwatercalcs.xlsx` Sheet `Collection Calcs (SI)`):**
  - Roof Area = `200 m²`, Runoff Coefficient = `0.90`, Tank Capacity = `25,500 L`, First-Flush = `0 mm` (raw sheet comparison).
  - Monthly Rainfall (mm): `[18.4, 11.7, 2.8, 2.4, 1.1, 19.7, 162.8, 209.2, 141.6, 50.0, 21.3, 26.3]` (Annual = `667.3 mm`).
  - Monthly Demand (L): `5,500 L/month` (`66,000 L/yr`).
- **Expected Outputs (exact spreadsheet match):**
  - Annual Collection = `200 × 667.3 × 0.90` = **`120,114 L`**.
  - Year 1 End (Dec) Volume = **`23,068 L`** (starting full in Jan at `25,500 L`, dipping to `4,786 L` in Jun, refilling to `25,500 L` Jul–Oct).
  - Year 2 End (Dec) Volume = **`23,068 L`** (dipping to `166 L` in Jun, never hitting `0`).
  - Attrition = `false`, Reliability = **`100%`**, Recommendation = **`sustainable_supply`**.

### Benchmark C — Pune RWA (`350 m²` Flat RCC Roof, UDCPR + PMC 5% Rebate)
- **Inputs:** Plot = `500 m²`, Roof = `350 m²` (`flat_rcc`, `C = 0.85`), Annual Rainfall = `760 mm` over `55` rainy days, First-Flush = `1.0 mm`, Groundwater Block = `semi_critical`, Post-Monsoon Depth = `8.5 m`, Soil = Group B (`12 mm/hr`).
- **Expected Outputs:**
  - Gross Harvest = `350 × 760 × 0.85 = 226,100 L`.
  - First-Flush Loss = `350 × 1.0 × 55 = 19,250 L`.
  - Net Harvest = **`206,850 L`**.
  - Bylaw Check: Mandatory under Maharashtra UDCPR 2020 (`500 >= 300 m²`), eligible for **PMC 5% Property Tax Rebate**.
  - Strategy: **`both`** (safe vadose depth `8.5 m >= 3.0 m` in `semi_critical` block).

### Benchmark D — High Water Table Safety Override (`BWSSB-72A`)
- **Inputs:** Bengaluru `150 m²` roof in `over_exploited` block, **but** post-monsoon groundwater depth = `1.8 m` (`< 3.0 m`).
- **Expected Outputs:** Strategy forced to **`store`** (recharge disallowed) with explicit `BWSSB-72A` high water-table warning.
