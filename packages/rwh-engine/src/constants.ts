import type { DemandTier, HydrologicSoilGroup, RoofMaterial } from "@varsha/data-contracts";

export const ENGINE_VERSION = "0.1.0";

export const SQFT_PER_M2 = 10.7639104167;
export const LITRES_PER_M3 = 1000;
export const LITRES_PER_CUFT = 28.316846592;
export const FT_PER_M = 3.280839895;

export const CITATIONS = {
  "IS-15797":
    "Bureau of Indian Standards, IS 15797:2008 — Roof-Top Rainwater Harvesting — Guidelines.",
  "KSCST-TW":
    "KSCST (AR Shivakumar, PI RWH), RWH Tank and Well Sizes, IISc Bengaluru (https://www.kscst.org.in/rwh_files/pdf/RWH_Tank_and_Well_Sizes.pdf).",
  "BWSSB-72A":
    "Bangalore Water Supply and Sewerage (Amendment) Act, 2009 — Section 72A & BWSSB RWH Guidelines (https://www.kscst.org.in/rwh_files/pdf/BWSSB_RWH_Act.pdf).",
  "KSCST-2020":
    "KSCST RWH Cell, Rainwater Harvesting Brochure (Aug 2020), IISc Bengaluru (https://www.kscst.org.in/rwh_files/RWH_brochure_Aug2020_Eng.pdf).",
  "CGWB-AR":
    "Central Ground Water Board (CGWB), Manual on Artificial Recharge of Ground Water, Ministry of Jal Shakti, Govt. of India.",
  "CPHEEO-WS":
    "CPHEEO Manual on Water Supply and Treatment (MoHUA) & BIS IS 1172:1993 — Code of Basic Requirements for Water Supply.",
  "APPROPEDIA-WB":
    "Lonny Grafman / Appropedia (To Catch the Rain) — Two-Year Cyclic Monthly Tank Water Balance Model.",
  "UDCPR-MH":
    "Govt. of Maharashtra UDCPR 2020 & Pune Municipal Corporation (PMC) 5% Property Tax Rebate for Operational RWH.",
  "MBBL-2016":
    "Ministry of Housing and Urban Affairs (MoHUA) / TCPO, Model Building Bye-Laws (MBBL) 2016 — Rainwater Harvesting Provisions.",
  "CEA-CO2":
    "Central Electricity Authority (CEA), CO2 Baseline Database for the Indian Power Sector (0.727 kg CO2/kWh).",
  "SOR-IND":
    "Indicative BOM rates benchmarked to CPWD DSR 2023, Maharashtra PWD SSR, and Karnataka KPWD Common SR.",
} as const;

export const RUNOFF_COEFFICIENTS: Record<RoofMaterial, number> = {
  flat_rcc: 0.85,
  metal_sheet: 0.9,
  sloped_tile: 0.8,
  asbestos_other: 0.75,
  paved_open: 0.7,
};

export const DEMAND_LPCD_BY_TIER: Record<Exclude<DemandTier, "custom">, number> = {
  urban_full: 135,
  non_potable_reuse: 45,
  rural_jjm: 55,
};

/** USDA Hydrologic Soil Groups (HYSOGs250m) representative infiltration rates (mm/hr). */
export const SOIL_INFILTRATION_MM_PER_HR: Record<HydrologicSoilGroup, number> = {
  A: 25,
  B: 12,
  C: 4,
  D: 1.5,
};

/** KSCST / BWSSB minimum recharge well depth (3.0 m / 10 ft). */
export const MIN_RECHARGE_WELL_DEPTH_M = 3.0;
export const MIN_SAFE_VADOSE_DEPTH_M = 3.0;

/** CGWB typical graded filter-media void porosity for filled recharge pits. */
export const CGWB_MEDIA_POROSITY = 0.35;

/** CEA India grid emission factor (kg CO2 per kWh) and indicative water pumping intensity (kWh/kL). */
export const CEA_GRID_CO2_KG_PER_KWH = 0.727;
export const WATER_ENERGY_KWH_PER_KL = 1.0;

export const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

export const STANDARD_TANK_SIZES_LITRES = [
  1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 25000, 30000, 40000, 50000, 75000,
  100000, 150000, 200000,
] as const;
