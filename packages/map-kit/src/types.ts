export type MapZoomPreset =
  | "india"
  | "mhka"
  | "north"
  | "west"
  | "south"
  | "east"
  | "pune"
  | "blr";

export type MapAvailabilityFilter = "all" | "avail" | "pending";

/**
 * Compact tuple serialized in india-talukas-mercator.json:
 * [talukaName, districtName, stateIndex, lon, lat, availFlag (1|0), svgPath, canvasX, canvasY]
 */
export type TalukaTuple = readonly [
  string,
  string,
  number,
  number,
  number,
  0 | 1,
  string,
  number,
  number,
];

export interface IndiaMapBundle {
  meta: {
    version: string;
    projection: string;
    viewBox: readonly [number, number, number, number];
    liveStates: readonly string[];
    sources: readonly string[];
  };
  sn: readonly string[];
  s: readonly (readonly [string, string])[];
  t: readonly TalukaTuple[];
  latLines: readonly (readonly [number, number])[];
  lonLines: readonly (readonly [number, number])[];
  labels: readonly (readonly [string, number, number, 0 | 1])[];
  seaLabels: readonly (readonly [string, number, number])[];
  zooms: Record<MapZoomPreset, string>;
}

export interface TalukaRecord {
  index: number;
  name: string;
  district: string;
  state: string;
  lon: number;
  lat: number;
  available: boolean;
  svgPath: string;
  canvasX: number;
  canvasY: number;
}

export type MapGroundwaterCategory =
  | "safe"
  | "semi_critical"
  | "critical"
  | "over_exploited"
  | "saline";

export type MapSoilGroup = "A" | "B" | "C" | "D";

export type MapJurisdictionCode =
  | "KA_BENGALURU_BWSSB"
  | "MH_PUNE_PMC"
  | "MH_UDCPR_GENERAL"
  | "INDIA_MBBL_GENERAL";

export interface LiveTalukaProfile {
  status: "available";
  granularity: "curated_benchmark" | "regional_interpolated";
  taluka: TalukaRecord;
  annualRainfallMm: number;
  monthlyRainfallMm: readonly [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  designIntensityMmPerHr: number;
  groundwaterCategory: MapGroundwaterCategory;
  postMonsoonWaterDepthM: number;
  soilGroup: MapSoilGroup;
  jurisdiction: MapJurisdictionCode;
  aquiferLabel: string;
  waterTariffInrPerKl: number;
  recommendedModeLabel: string;
  bylawTag: string;
  bylawSummary: string;
  bylawCitation: string;
  insight: string;
  rainfallCitation: string;
  groundwaterCitation: string;
  datasetVersions: Record<string, string>;
}

export interface PendingTalukaProfile {
  status: "pending";
  taluka: TalukaRecord;
  stateNormalMm: number;
  futureDataSlot: string;
  checklist: readonly { label: string; ready: boolean; note: string }[];
  stateBaselineCitation: string;
}

export type ResolvedTalukaProfile = LiveTalukaProfile | PendingTalukaProfile;

export interface LoaderFact {
  text: string;
  citation: string;
}

export const LOADER_MONSOON_FACTS: readonly LoaderFact[] = [
  {
    text: "1 mm of rain over a 100 m² roof yields 100 litres of rainwater before runoff and first-flush losses.",
    citation: "Cite: BIS IS 15797:2008 & KSCST RWH Brochure (2020)",
  },
  {
    text: "Just 60 km separates Paud (~2,780 mm) on the Sahyadri crest from Baramati (~480 mm) in Pune's rain shadow — proving taluka-level hydrology matters.",
    citation: "Cite: IMD Climatological Normals (1971–2020) & CHIRPS v3.0",
  },
  {
    text: "Never route rooftop rainwater directly into a live borewell — install a hollow precast RCC ring recharge well (min 3.0 m deep) beside it.",
    citation: "Cite: BWSSB (Amendment) Act 2009 Sec 72A & Dr. A. R. Shivakumar (KSCST)",
  },
] as const;
