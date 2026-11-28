import type {
  IndiaMapBundle,
  LiveTalukaProfile,
  MapGroundwaterCategory,
  MapJurisdictionCode,
  MapSoilGroup,
  PendingTalukaProfile,
  ResolvedTalukaProfile,
  TalukaRecord,
  TalukaTuple,
} from "./types.js";

export const STATE_NORMALS_MM: Readonly<Record<string, number>> = {
  Ladakh: 120,
  Rajasthan: 490,
  Haryana: 560,
  Punjab: 640,
  Gujarat: 810,
  Delhi: 770,
  "Jammu & Kashmir": 1050,
  "Himachal Pradesh": 1250,
  Uttarakhand: 1540,
  "Uttar Pradesh": 950,
  "Madhya Pradesh": 1080,
  Bihar: 1180,
  Jharkhand: 1280,
  Chhattisgarh: 1340,
  "West Bengal": 1750,
  Odisha: 1460,
  Telangana: 930,
  "Andhra Pradesh": 920,
  "Tamil Nadu": 940,
  Puducherry: 1280,
  Kerala: 2920,
  Goa: 3020,
  Sikkim: 2740,
  Assam: 2350,
  Meghalaya: 3800,
  "Arunachal Pradesh": 2780,
  Nagaland: 1880,
  Manipur: 1620,
  Mizoram: 2450,
  Tripura: 2250,
  "Andaman & Nicobar": 2960,
  Chandigarh: 1060,
  Lakshadweep: 1600,
  "Dadra and Nagar Haveli and Daman and Diu": 2150,
  Maharashtra: 1150,
  Karnataka: 1180,
};

interface BenchmarkSeed {
  annualMm: number;
  monthlyMm: readonly [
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
  samplePins: readonly string[];
  insight: string;
}

export const BENCHMARK_TALUKA_PROFILES: Readonly<Record<string, BenchmarkSeed>> = {
  "Bangalore|Bangalore Urban|Karnataka": {
    annualMm: 970,
    monthlyMm: [2, 8, 15, 50, 108, 86, 112, 137, 212, 168, 56, 16],
    designIntensityMmPerHr: 75,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 11.4,
    soilGroup: "B",
    jurisdiction: "KA_BENGALURU_BWSSB",
    aquiferLabel: "Crystalline Granite Gneiss · 11.4 mbgl",
    waterTariffInrPerKl: 65,
    samplePins: ["560001", "560034", "560066", "560078"],
    insight:
      "Bimodal showers across 8 months (May + Sep–Oct) let Bengaluru rooftops achieve high tank reliability with modest sumps; BWSSB Sec 72A mandates RWH on plots ≥ 1,200 sq.ft (new) and ≥ 2,400 sq.ft (existing).",
  },
  "Bangalore Urban HQ|Bangalore Urban|Karnataka": {
    annualMm: 970,
    monthlyMm: [2, 8, 15, 50, 108, 86, 112, 137, 212, 168, 56, 16],
    designIntensityMmPerHr: 75,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 11.8,
    soilGroup: "B",
    jurisdiction: "KA_BENGALURU_BWSSB",
    aquiferLabel: "Crystalline Gneiss · 11.8 mbgl",
    waterTariffInrPerKl: 65,
    samplePins: ["560002", "560011", "560038"],
    insight:
      "Core BBMP zone governed by BWSSB Section 72A (20 L/m² roof + 10 L/m² paved minimum capacity) with KSCST hollow precast ring well recharge standards.",
  },
  "Anekal|Bangalore Urban|Karnataka": {
    annualMm: 890,
    monthlyMm: [2, 6, 12, 46, 100, 76, 100, 124, 196, 158, 54, 16],
    designIntensityMmPerHr: 75,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 15.2,
    soilGroup: "B",
    jurisdiction: "KA_BENGALURU_BWSSB",
    aquiferLabel: "Granite Gneiss · 15.2 mbgl",
    waterTariffInrPerKl: 85,
    samplePins: ["560100", "562106"],
    insight:
      "Rapidly urbanizing Electronic City / Sarjapur belt with heavy tanker dependence—precast ring wells beside depleted borewells yield fast payback.",
  },
  "Devanhalli|Bangalore Rural|Karnataka": {
    annualMm: 810,
    monthlyMm: [2, 5, 10, 42, 92, 68, 92, 112, 180, 146, 48, 13],
    designIntensityMmPerHr: 70,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 18.0,
    soilGroup: "B",
    jurisdiction: "KA_BENGALURU_BWSSB",
    aquiferLabel: "Crystalline Granite · 18.0 mbgl",
    waterTariffInrPerKl: 75,
    samplePins: ["562110"],
    insight:
      "Deep water tables near Devanahalli / Airport corridor make campus-scale recharge wells and covered storage top priority.",
  },
  "Pune HQ|Pune|Maharashtra": {
    annualMm: 760,
    monthlyMm: [1, 1, 3, 14, 38, 142, 198, 132, 134, 72, 20, 5],
    designIntensityMmPerHr: 75,
    groundwaterCategory: "semi_critical",
    postMonsoonWaterDepthM: 8.5,
    soilGroup: "B",
    jurisdiction: "MH_PUNE_PMC",
    aquiferLabel: "Deccan Trap Basalt · 8.5 mbgl",
    waterTariffInrPerKl: 50,
    samplePins: ["411001", "411004", "411038", "411045"],
    insight:
      "Pune City / Haveli receives concentrated June–October monsoon showers and qualifies for PMC's 5% general property tax rebate on operational RWH systems.",
  },
  "Paud|Pune|Maharashtra": {
    annualMm: 2780,
    monthlyMm: [1, 1, 3, 12, 34, 485, 1020, 740, 360, 102, 18, 4],
    designIntensityMmPerHr: 115,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 5.2,
    soilGroup: "B",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Fractured Deccan Basalt · 5.2 mbgl",
    waterTariffInrPerKl: 35,
    samplePins: ["412108"],
    insight:
      "Paud (Mulshi taluka) sits directly on the Sahyadri crest—receiving nearly 4× Pune city's rainfall just 30 km away; size downpipes for 115 mm/hr peak bursts.",
  },
  "Wadgaon|Pune|Maharashtra": {
    annualMm: 2150,
    monthlyMm: [1, 1, 3, 12, 32, 370, 780, 560, 290, 82, 15, 4],
    designIntensityMmPerHr: 100,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 5.8,
    soilGroup: "B",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Deccan Basalt · 5.8 mbgl",
    waterTariffInrPerKl: 40,
    samplePins: ["412106", "410401"],
    insight:
      "Maval / Lonavala belt experiences intense orographic rains—pair covered domestic sumps with safe overflow routing into recharge wells.",
  },
  "Bhor|Pune|Maharashtra": {
    annualMm: 1650,
    monthlyMm: [1, 1, 3, 14, 36, 295, 580, 410, 220, 72, 14, 4],
    designIntensityMmPerHr: 90,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 6.5,
    soilGroup: "B",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Deccan Basalt · 6.5 mbgl",
    waterTariffInrPerKl: 35,
    samplePins: ["412206"],
    insight:
      "Western Sahyadri foothills in Bhor capture reliable June–September monsoon inflows ideal for combined household storage and recharge.",
  },
  "Baramati|Pune|Maharashtra": {
    annualMm: 480,
    monthlyMm: [2, 1, 3, 10, 28, 78, 66, 62, 134, 74, 18, 4],
    designIntensityMmPerHr: 60,
    groundwaterCategory: "critical",
    postMonsoonWaterDepthM: 14.2,
    soilGroup: "C",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Weathered Deccan Basalt · 14.2 mbgl",
    waterTariffInrPerKl: 60,
    samplePins: ["413102"],
    insight:
      "Classic Deccan rain-shadow taluka (~480 mm/yr vs. 2,780 mm in Paud)—covered underground tanks dramatically outperform open ponds due to high summer evaporation.",
  },
  "Indapur|Pune|Maharashtra": {
    annualMm: 495,
    monthlyMm: [2, 1, 3, 10, 28, 82, 68, 65, 138, 76, 18, 4],
    designIntensityMmPerHr: 60,
    groundwaterCategory: "critical",
    postMonsoonWaterDepthM: 13.6,
    soilGroup: "C",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Deccan Basalt · 13.6 mbgl",
    waterTariffInrPerKl: 55,
    samplePins: ["413106"],
    insight:
      "Even in this low-rainfall rain-shadow taluka, a 100 m² RCC roof captures ~42,000 litres/year (~7 water tankers).",
  },
  "Mahabaleshwar|Satara|Maharashtra": {
    annualMm: 5600,
    monthlyMm: [3, 2, 5, 24, 56, 980, 2120, 1580, 620, 175, 28, 7],
    designIntensityMmPerHr: 140,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 4.5,
    soilGroup: "A",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Porous Laterite over Basalt · 4.5 mbgl",
    waterTariffInrPerKl: 45,
    samplePins: ["412806"],
    insight:
      "Wettest taluka in Maharashtra (>5,500 mm/yr)—high-velocity monsoon runoff requires heavy-duty leaf screens and oversized overflow channels.",
  },
  "Bombay|Greater Bombay|Maharashtra": {
    annualMm: 2420,
    monthlyMm: [1, 1, 1, 2, 18, 520, 840, 580, 340, 95, 18, 4],
    designIntensityMmPerHr: 120,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 4.0,
    soilGroup: "C",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Coastal Basalt & Marine Alluvium · 4.0 mbgl",
    waterTariffInrPerKl: 65,
    samplePins: ["400001", "400050", "400076"],
    insight:
      "Intense coastal monsoon (>2,400 mm/yr) with shallow water table & salinity risk favors filtered underground storage sumps and controlled recharge.",
  },
  "Nagpur|Nagpur|Maharashtra": {
    annualMm: 1160,
    monthlyMm: [14, 18, 16, 12, 20, 192, 338, 286, 186, 56, 14, 8],
    designIntensityMmPerHr: 85,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 8.2,
    soilGroup: "B",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Deccan Basalt / Crystalline Gneiss · 8.2 mbgl",
    waterTariffInrPerKl: 45,
    samplePins: ["440001", "440010", "440022"],
    insight:
      "Strong Bay-of-Bengal monsoon troughs (~1,160 mm/yr) paired with intense 45°C Vidarbha summers make insulated underground RCC sumps ideal.",
  },
  "Nashik|Nashik|Maharashtra": {
    annualMm: 815,
    monthlyMm: [2, 1, 2, 6, 22, 146, 245, 178, 142, 54, 14, 3],
    designIntensityMmPerHr: 75,
    groundwaterCategory: "semi_critical",
    postMonsoonWaterDepthM: 9.4,
    soilGroup: "B",
    jurisdiction: "MH_UDCPR_GENERAL",
    aquiferLabel: "Deccan Basalt · 9.4 mbgl",
    waterTariffInrPerKl: 45,
    samplePins: ["422001", "422005"],
    insight:
      "Upper Godavari basin transition zone where rooftop harvesting bridges dry March–May supply gaps.",
  },
  "Udupi|Udupi|Karnataka": {
    annualMm: 3850,
    monthlyMm: [2, 1, 6, 38, 168, 980, 1220, 810, 395, 178, 44, 8],
    designIntensityMmPerHr: 125,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 5.5,
    soilGroup: "A",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Porous Coastal Laterite · 5.5 mbgl",
    waterTariffInrPerKl: 35,
    samplePins: ["576101", "576104"],
    insight:
      "Coastal Udupi receives ~3,850 mm/yr; recharging open laterite dug wells prevents summer seawater salinity intrusion.",
  },
  "Mangalore|Dakshin Kannad|Karnataka": {
    annualMm: 3780,
    monthlyMm: [2, 1, 6, 40, 185, 960, 1180, 770, 385, 195, 48, 8],
    designIntensityMmPerHr: 125,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 5.8,
    soilGroup: "A",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Coastal Laterite · 5.8 mbgl",
    waterTariffInrPerKl: 40,
    samplePins: ["575001", "575025"],
    insight:
      "Intense coastal monsoon (>100 mm/hr cloudbursts) requires oversized gutters, dual first-flush diverters, and open-well recharge.",
  },
  "Tirthalli|Shimoga|Karnataka": {
    annualMm: 3450,
    monthlyMm: [2, 2, 8, 46, 130, 820, 1180, 790, 310, 126, 30, 6],
    designIntensityMmPerHr: 120,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 6.0,
    soilGroup: "B",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Western Ghats Gneiss · 6.0 mbgl",
    waterTariffInrPerKl: 30,
    samplePins: ["577432"],
    insight:
      "Home to Agumbe ('Cherrapunji of the South')—extreme Western Ghats orographic rainfall.",
  },
  "Mysore|Mysore|Karnataka": {
    annualMm: 805,
    monthlyMm: [4, 6, 14, 64, 138, 72, 74, 82, 132, 152, 52, 15],
    designIntensityMmPerHr: 70,
    groundwaterCategory: "semi_critical",
    postMonsoonWaterDepthM: 9.8,
    soilGroup: "B",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Crystalline Gneiss · 9.8 mbgl",
    waterTariffInrPerKl: 45,
    samplePins: ["570001", "570009"],
    insight:
      "Bimodal pre-monsoon (April–May) and northeast monsoon (Sep–Oct) rains sustain year-round tank cycling with minimal overflow waste.",
  },
  "Chitradurga|Chitradurga|Karnataka": {
    annualMm: 580,
    monthlyMm: [2, 2, 6, 28, 68, 60, 72, 82, 118, 102, 32, 8],
    designIntensityMmPerHr: 65,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 18.5,
    soilGroup: "B",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Crystalline Schist · 18.5 mbgl",
    waterTariffInrPerKl: 60,
    samplePins: ["577501"],
    insight:
      "Central Karnataka dry zone with severe groundwater stress—deep hollow precast ring wells maximize recharge per rupee.",
  },
  "Jaipur|Jaipur|Rajasthan": {
    annualMm: 610,
    monthlyMm: [7, 8, 5, 6, 16, 62, 208, 198, 76, 14, 6, 4],
    designIntensityMmPerHr: 65,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 22.0,
    soilGroup: "B",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Quaternary Alluvium & Quartzite · 22.0 mbgl",
    waterTariffInrPerKl: 75,
    samplePins: ["302001", "302015", "302020"],
    insight:
      "Over 80% of Jaipur's rain falls in July–September; traditional covered underground tankas (sumps) plus deep recharge shafts combat severe groundwater decline.",
  },
  "Jaisalmer|Jaisalmer|Rajasthan": {
    annualMm: 210,
    monthlyMm: [2, 3, 2, 3, 8, 22, 72, 68, 24, 4, 1, 1],
    designIntensityMmPerHr: 45,
    groundwaterCategory: "critical",
    postMonsoonWaterDepthM: 28.0,
    soilGroup: "A",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Lathi Sandstone (Thar Desert) · 28.0 mbgl",
    waterTariffInrPerKl: 95,
    samplePins: ["345001"],
    insight:
      "Thar Desert arid zone (~210 mm/yr): sealed underground tankas prevent >2,000 mm/yr pan evaporation and deliver clean drinking-grade rainwater.",
  },
  "Surat HQ|Surat|Gujarat": {
    annualMm: 1380,
    monthlyMm: [1, 1, 1, 2, 10, 265, 490, 345, 215, 40, 8, 2],
    designIntensityMmPerHr: 100,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 7.5,
    soilGroup: "B",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Tapi Alluvial Plain · 7.5 mbgl",
    waterTariffInrPerKl: 45,
    samplePins: ["395001", "395007"],
    insight:
      "South Gujarat coastal corridor receives strong June–September rains; percolation wells under Gujarat GDCR 2017 recharge coastal alluvial aquifers against salinity.",
  },
  "Mylapore Tiruvallikk|Chennai|Tamil Nadu": {
    annualMm: 1380,
    monthlyMm: [24, 12, 8, 16, 46, 58, 98, 134, 142, 308, 378, 156],
    designIntensityMmPerHr: 110,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 9.2,
    soilGroup: "A",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Coastal Sandy Alluvium · 9.2 mbgl",
    waterTariffInrPerKl: 80,
    samplePins: ["600004", "600020", "600041"],
    insight:
      "India's Northeast Monsoon flagship (~60% of annual rain falls Oct–Dec); Tamil Nadu's 2003 statewide RWH mandate turned Chennai's sandy coastal aquifer into a national benchmark.",
  },
  "Coimbatore|Coimbatore|Tamil Nadu": {
    annualMm: 690,
    monthlyMm: [12, 10, 18, 48, 66, 42, 48, 44, 68, 178, 122, 34],
    designIntensityMmPerHr: 70,
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 19.5,
    soilGroup: "B",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Hard-Rock Hornblende Gneiss · 19.5 mbgl",
    waterTariffInrPerKl: 65,
    samplePins: ["641001", "641018"],
    insight:
      "Palghat Gap shadow zone with October–November peak; Tamil Nadu Combined Development & Building Rules 2019 mandate RWH on every urban building.",
  },
  "Cochin|Ernakulam|Kerala": {
    annualMm: 3080,
    monthlyMm: [22, 24, 42, 118, 320, 695, 650, 420, 295, 315, 145, 34],
    designIntensityMmPerHr: 120,
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 4.2,
    soilGroup: "A",
    jurisdiction: "INDIA_MBBL_GENERAL",
    aquiferLabel: "Coastal Laterite & Alluvium · 4.2 mbgl",
    waterTariffInrPerKl: 40,
    samplePins: ["682001", "682011", "682020"],
    insight:
      "Abundant twin-monsoon rainfall (~3,080 mm/yr) over porous coastal laterite—Kerala Municipality Building Rules 2019 mandate storage tanks and open-well recharge.",
  },
};

// Normalized monthly seasonal distribution curves (sum = 1.0)
const SEASONAL_CURVES: Record<string, readonly number[]> = {
  konkan: [0.001, 0.001, 0.002, 0.008, 0.036, 0.24, 0.34, 0.22, 0.1, 0.04, 0.01, 0.002],
  ghats: [0.001, 0.001, 0.002, 0.007, 0.022, 0.2, 0.36, 0.25, 0.11, 0.038, 0.007, 0.002],
  deccan: [0.004, 0.003, 0.006, 0.02, 0.052, 0.165, 0.185, 0.155, 0.23, 0.135, 0.036, 0.009],
  vidarbha: [0.012, 0.015, 0.014, 0.01, 0.017, 0.168, 0.292, 0.248, 0.158, 0.048, 0.012, 0.006],
  southKa: [0.003, 0.008, 0.016, 0.054, 0.125, 0.088, 0.105, 0.13, 0.21, 0.18, 0.064, 0.017],
  gujarat: [0.002, 0.002, 0.002, 0.003, 0.009, 0.175, 0.375, 0.265, 0.135, 0.024, 0.006, 0.002],
  rajasthan: [0.011, 0.013, 0.008, 0.01, 0.026, 0.102, 0.342, 0.324, 0.125, 0.023, 0.01, 0.006],
  tamilNadu: [0.018, 0.01, 0.012, 0.025, 0.052, 0.045, 0.065, 0.085, 0.105, 0.238, 0.25, 0.095],
  kerala: [0.008, 0.009, 0.016, 0.04, 0.102, 0.228, 0.215, 0.136, 0.094, 0.1, 0.042, 0.01],
};

function distributeMonthly(
  annualMm: number,
  curveKey: keyof typeof SEASONAL_CURVES,
): [number, number, number, number, number, number, number, number, number, number, number, number] {
  const weights = SEASONAL_CURVES[curveKey] ?? SEASONAL_CURVES["deccan"]!;
  const raw = weights.map((w) => Math.round(annualMm * w));
  const sum = raw.reduce((a, b) => a + b, 0);
  const diff = Math.round(annualMm) - sum;
  raw[6] = Math.max(0, (raw[6] ?? 0) + diff);
  return raw as [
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
}

export function slugifyRegion(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function tupleToTalukaRecord(
  tuple: TalukaTuple,
  index: number,
  stateNames: readonly string[],
): TalukaRecord {
  const [name, district, stateIdx, lon, lat, avail, svgPath, canvasX, canvasY] = tuple;
  return {
    index,
    name,
    district,
    state: stateNames[stateIdx] ?? "India",
    lon,
    lat,
    available: avail === 1,
    svgPath,
    canvasX,
    canvasY,
  };
}

function resolveBylawMeta(
  jurisdiction: MapJurisdictionCode,
  state: string,
): { tag: string; summary: string; citation: string } {
  if (jurisdiction === "KA_BENGALURU_BWSSB") {
    return {
      tag: "BWSSB Sec 72A",
      summary:
        "Mandatory for new plots ≥ 1,200 sq.ft & existing ≥ 2,400 sq.ft. Minimum capacity = 20 L/m² roof + 10 L/m² paved.",
      citation: "Cite: BWSSB (Amendment) Act, 2009 Sec 72A (via KSCST)",
    };
  }
  if (jurisdiction === "MH_PUNE_PMC") {
    return {
      tag: "UDCPR + PMC 5%",
      summary:
        "Mandatory under Maharashtra UDCPR 2020 for plots ≥ 300 m². Operational RWH in PMC limits earns a 5% general property tax rebate.",
      citation: "Cite: Maharashtra UDCPR 2020 & PMC Property Tax Circular",
    };
  }
  if (jurisdiction === "MH_UDCPR_GENERAL" || state === "Maharashtra") {
    return {
      tag: "MH UDCPR 2020",
      summary:
        "Mandatory under Maharashtra UDCPR 2020 for new/rebuilt structures on plots ≥ 300 m² (required for Occupancy Certificate).",
      citation: "Cite: Maharashtra UDCPR 2020 (Urban Development Dept.)",
    };
  }
  if (state === "Tamil Nadu") {
    return {
      tag: "TN CDBR 2019",
      summary:
        "Mandatory statewide for all buildings under Tamil Nadu Combined Development & Building Rules 2019 (pioneered in 2003).",
      citation: "Cite: Tamil Nadu Combined Development & Building Rules, 2019",
    };
  }
  if (state === "Kerala") {
    return {
      tag: "Kerala KMBR 2019",
      summary:
        "Mandatory storage & recharge structures under Kerala Municipality / Panchayat Building Rules 2019 (min 50 L/m² roof in scarcity zones).",
      citation: "Cite: Kerala Municipality Building Rules (KMBR), 2019",
    };
  }
  if (state === "Gujarat") {
    return {
      tag: "Gujarat GDCR 2017",
      summary:
        "Mandatory percolation well / RWH system under Gujarat Comprehensive General Development Control Regulations (GDCR 2017) for plots ≥ 80 m².",
      citation: "Cite: Gujarat Comprehensive GDCR 2017 & ULB Bye-Laws",
    };
  }
  if (state === "Rajasthan") {
    return {
      tag: "Rajasthan BBL 2020",
      summary:
        "Mandatory RWH tanka / recharge shaft for plots ≥ 300 m² under Rajasthan Unified Building Bye-Laws 2020 (occupancy prerequisite).",
      citation: "Cite: Rajasthan Unified Building Bye-Laws, 2020",
    };
  }
  return {
    tag: "Karnataka / KSCST",
    summary:
      "Follows Karnataka urban RWH rules and KSCST / IISc sizing standards (minimum 3.0 m deep hollow precast RCC ring well).",
    citation: "Cite: KSCST RWH Guidelines (Dr. A. R. Shivakumar) & MoHUA MBBL 2016",
  };
}

export function resolveTalukaProfile(taluka: TalukaRecord): ResolvedTalukaProfile {
  if (!taluka.available) {
    const stateNormalMm = STATE_NORMALS_MM[taluka.state] ?? 1000;
    const pending: PendingTalukaProfile = {
      status: "pending",
      taluka,
      stateNormalMm,
      futureDataSlot: `data/samples/${slugifyRegion(taluka.state)}/${slugifyRegion(taluka.district)}/${slugifyRegion(taluka.name)}.json`,
      checklist: [
        { label: "1. Political Boundary (Taluka Polygon)", ready: true, note: "Loaded" },
        { label: "2. Taluka Rainfall Series (CHIRPS v3.0 / IMD)", ready: false, note: "Pending" },
        { label: "3. CGWB Block Groundwater Stage (2024)", ready: false, note: "Pending" },
        { label: "4. Municipal / ULB RWH Bylaw & Rebate", ready: false, note: "Pending" },
        { label: "5. Verified Local RWH Installers", ready: false, note: "Phase 2+" },
      ],
      stateBaselineCitation: "Cite: IMD 1971–2020 State Normal (GODL-India) & MoHUA MBBL 2016",
    };
    return pending;
  }

  const key = `${taluka.name}|${taluka.district}|${taluka.state}`;
  const curated = BENCHMARK_TALUKA_PROFILES[key];
  if (curated) {
    const bylaw = resolveBylawMeta(curated.jurisdiction, taluka.state);
    const live: LiveTalukaProfile = {
      status: "available",
      granularity: "curated_benchmark",
      taluka,
      annualRainfallMm: curated.annualMm,
      monthlyRainfallMm: curated.monthlyMm,
      designIntensityMmPerHr: curated.designIntensityMmPerHr,
      groundwaterCategory: curated.groundwaterCategory,
      postMonsoonWaterDepthM: curated.postMonsoonWaterDepthM,
      soilGroup: curated.soilGroup,
      jurisdiction: curated.jurisdiction,
      aquiferLabel: curated.aquiferLabel,
      waterTariffInrPerKl: curated.waterTariffInrPerKl,
      recommendedModeLabel:
        curated.annualMm > 2200
          ? "Covered Sump + Overflow Recharge"
          : curated.groundwaterCategory === "over_exploited"
            ? "Priority Precast Ring Well + Sump"
            : "Store + Recharge Well",
      bylawTag: bylaw.tag,
      bylawSummary: bylaw.summary,
      bylawCitation: bylaw.citation,
      insight: curated.insight,
      rainfallCitation: "Cite: IMD 1971–2020 Normals (GODL-India) & CHIRPS v3.0 (CC0)",
      groundwaterCitation: "Cite: CGWB 2024 (IN-GRES) & NAQUIM",
      datasetVersions: {
        rainfall: "varsha-mh-ka-profiles-2026.1 (IMD/CHIRPS)",
        groundwater: "cgwb-ingres-2024-sample",
        bylaws: "varsha-bylaws-2026.1",
      },
    };
    return live;
  }

  // Physically grounded regional models for the 6 live states (MH, KA, GJ, RJ, TN, KL)
  const isMH = taluka.state === "Maharashtra";
  const coastLon = 72.75 + Math.max(0, 19.8 - taluka.lat) * 0.3;
  const dCoast = taluka.lon - coastLon;

  let annualRainfallMm: number;
  let groundwaterCategory: MapGroundwaterCategory;
  let postMonsoonWaterDepthM: number;
  let soilGroup: MapSoilGroup;
  let aquiferLabel: string;
  let curveKey: keyof typeof SEASONAL_CURVES;
  let designIntensityMmPerHr: number;
  let insight: string;

  if (taluka.state === "Rajasthan") {
    // Strong West (Thar Desert ~200 mm) to SE (Hadoti/Aravalli ~850 mm) gradient
    annualRainfallMm = Math.round(Math.max(185, Math.min(920, 190 + (taluka.lon - 70.0) * 95 + (27.5 - taluka.lat) * 28)));
    groundwaterCategory = annualRainfallMm < 450 ? "over_exploited" : annualRainfallMm < 650 ? "critical" : "semi_critical";
    postMonsoonWaterDepthM = annualRainfallMm < 450 ? 24.0 : 16.5;
    soilGroup = taluka.lon < 73.5 ? "A" : "B";
    aquiferLabel = taluka.lon < 73.5 ? "Thar Desert Alluvium / Sandstone · 20–30 mbgl" : "Aravalli Quartzite & Alluvium · 14–20 mbgl";
    curveKey = "rajasthan";
    designIntensityMmPerHr = 55;
    insight = `Rajasthan semi-arid/arid monsoon (~${annualRainfallMm} mm/yr): sealed underground tankas stop >2,000 mm/yr evaporation and secure summer potable supply.`;
  } else if (taluka.state === "Gujarat") {
    // Strong NW (Kachchh ~380 mm) to South Gujarat (Valsad/Dang ~1,950 mm) gradient
    annualRainfallMm = Math.round(Math.max(360, Math.min(1950, 420 + (taluka.lon - 69.5) * 165 + (24.0 - taluka.lat) * 155)));
    groundwaterCategory = annualRainfallMm < 650 ? "over_exploited" : annualRainfallMm < 950 ? "semi_critical" : "safe";
    postMonsoonWaterDepthM = annualRainfallMm < 700 ? 18.0 : 9.5;
    soilGroup = taluka.lon < 71.5 ? "B" : "C";
    aquiferLabel = taluka.lat < 22.0 ? "Deccan Basalt / Coastal Alluvium · 8–12 mbgl" : "Gujarat Alluvial Basin · 14–22 mbgl";
    curveKey = "gujarat";
    designIntensityMmPerHr = annualRainfallMm > 1200 ? 95 : 70;
    insight = `Gujarat monsoon gradient (~${annualRainfallMm} mm/yr): GDCR 2017 percolation wells replenish alluvial aquifers and mitigate coastal salinity.`;
  } else if (taluka.state === "Tamil Nadu") {
    // Northeast monsoon dominant; coastal east (~1,150–1,400 mm) vs interior lee (~650–900 mm)
    annualRainfallMm = Math.round(Math.max(640, Math.min(1480, 720 + (taluka.lon - 77.2) * 175 + (taluka.lat - 10.5) * 55)));
    groundwaterCategory = annualRainfallMm < 880 ? "over_exploited" : "semi_critical";
    postMonsoonWaterDepthM = annualRainfallMm < 880 ? 16.0 : 10.5;
    soilGroup = taluka.lon > 79.4 ? "A" : "B";
    aquiferLabel = taluka.lon > 79.4 ? "Coastal Sandy Alluvium · 7–11 mbgl" : "Peninsular Crystalline Gneiss · 13–19 mbgl";
    curveKey = "tamilNadu";
    designIntensityMmPerHr = 90;
    insight = `Northeast monsoon (Oct–Dec) drives ~55% of annual rainfall (~${annualRainfallMm} mm/yr); statewide mandatory RWH rules apply under TN CDBR 2019.`;
  } else if (taluka.state === "Kerala") {
    // Humid tropical twin-monsoon (2,100–3,600 mm)
    annualRainfallMm = Math.round(Math.max(2100, Math.min(3650, 2450 + (taluka.lat - 8.5) * 240)));
    groundwaterCategory = "safe";
    postMonsoonWaterDepthM = 4.5;
    soilGroup = "A";
    aquiferLabel = "Porous Laterite & Coastal Alluvium · 3–6 mbgl";
    curveKey = "kerala";
    designIntensityMmPerHr = 120;
    insight = `Kerala twin-monsoon (~${annualRainfallMm} mm/yr) over porous laterite is ideal for open dug-well recharge and covered domestic storage under KMBR 2019.`;
  } else if (dCoast < 0.45) {
    annualRainfallMm = Math.round(taluka.lat < 15.5 ? 3450 : 2850);
    groundwaterCategory = "safe";
    postMonsoonWaterDepthM = 5.5;
    soilGroup = "A";
    aquiferLabel = "Coastal Laterite & Alluvium · 5–7 mbgl";
    curveKey = "konkan";
    designIntensityMmPerHr = 120;
    insight = `Coastal ${isMH ? "Konkan" : "Karavali"} belt receives intense southwest monsoon; covered tanks bridge dry April–May wells.`;
  } else if (dCoast < 0.85) {
    annualRainfallMm = Math.round(taluka.lat < 15.5 ? 2350 : 1850);
    groundwaterCategory = "safe";
    postMonsoonWaterDepthM = 6.5;
    soilGroup = "B";
    aquiferLabel = isMH
      ? "Fractured Deccan Basalt · 6–8 mbgl"
      : "Western Ghats Gneiss · 6–8 mbgl";
    curveKey = "ghats";
    designIntensityMmPerHr = 100;
    insight =
      "Western Ghats orographic uplift delivers >1,800 mm/yr here—size downpipes and overflow channels for intense monsoon bursts.";
  } else if (dCoast < 2.2) {
    annualRainfallMm = Math.round(520 + (dCoast - 0.85) * 180 + (taluka.lat < 13.5 ? 240 : 0));
    groundwaterCategory = annualRainfallMm < 680 ? "critical" : "semi_critical";
    if (!isMH && taluka.lat < 14.5 && taluka.lon > 76.4) {
      groundwaterCategory = "over_exploited";
    }
    postMonsoonWaterDepthM = groundwaterCategory === "over_exploited" ? 15.0 : 11.5;
    soilGroup = isMH ? "C" : "B";
    aquiferLabel = isMH
      ? "Deccan Trap Basalt · 11–14 mbgl"
      : "Crystalline Granite/Gneiss · 12–18 mbgl";
    curveKey = !isMH && taluka.lat < 14.0 ? "southKa" : "deccan";
    designIntensityMmPerHr = 65;
    insight =
      "Deccan rain-shadow zone in the lee of the Western Ghats; paired covered sumps + precast ring wells maximize dry-season resilience.";
  } else if (taluka.lon > 78.6) {
    annualRainfallMm = Math.round(1150 + (taluka.lon - 78.6) * 210);
    groundwaterCategory = "safe";
    postMonsoonWaterDepthM = 8.0;
    soilGroup = "B";
    aquiferLabel = "Crystalline Gneiss / Gondwana Sandstone · 7–9 mbgl";
    curveKey = "vidarbha";
    designIntensityMmPerHr = 85;
    insight = `Eastern Vidarbha receives strong Bay-of-Bengal monsoon troughs (~${annualRainfallMm} mm/yr), ideal for insulated underground RCC sumps.`;
  } else {
    annualRainfallMm = Math.round(740 + (taluka.lon - 76.2) * 110);
    groundwaterCategory = annualRainfallMm < 780 ? "semi_critical" : "safe";
    postMonsoonWaterDepthM = 10.5;
    soilGroup = "B";
    aquiferLabel = isMH ? "Deccan Basalt · 9–12 mbgl" : "Basalt & Limestone · 10–13 mbgl";
    curveKey = "deccan";
    designIntensityMmPerHr = 75;
    insight = `Moderate monsoon (~${annualRainfallMm} mm/yr) enables a 100 m² rooftop to capture ~${Math.round(100 * annualRainfallMm * 0.85).toLocaleString("en-IN")} litres/year.`;
  }

  const jurisdiction: MapJurisdictionCode = taluka.district.includes("Bangalore")
    ? "KA_BENGALURU_BWSSB"
    : taluka.district === "Pune"
      ? "MH_PUNE_PMC"
      : isMH
        ? "MH_UDCPR_GENERAL"
        : "INDIA_MBBL_GENERAL";
  const bylaw = resolveBylawMeta(jurisdiction, taluka.state);

  return {
    status: "available",
    granularity: "regional_interpolated",
    taluka,
    annualRainfallMm,
    monthlyRainfallMm: distributeMonthly(annualRainfallMm, curveKey),
    designIntensityMmPerHr,
    groundwaterCategory,
    postMonsoonWaterDepthM,
    soilGroup,
    jurisdiction,
    aquiferLabel,
    waterTariffInrPerKl: groundwaterCategory === "over_exploited" ? 65 : 45,
    recommendedModeLabel:
      annualRainfallMm > 2200
        ? "Covered Sump + Overflow Recharge"
        : groundwaterCategory === "over_exploited"
          ? "Priority Precast Ring Well + Sump"
          : "Store + Recharge Well",
    bylawTag: bylaw.tag,
    bylawSummary: bylaw.summary,
    bylawCitation: bylaw.citation,
    insight,
    rainfallCitation: "Cite: IMD 1971–2020 Regional Gradient & CHIRPS v3.0 (Phase 1 sample)",
    groundwaterCitation: "Cite: CGWB 2024 (IN-GRES) & NAQUIM Regional Classification",
    datasetVersions: {
      rainfall: "varsha-mh-ka-regional-2026.1 (CHIRPS/IMD)",
      groundwater: "cgwb-ingres-2024-regional",
      bylaws: "varsha-bylaws-2026.1",
    },
  };
}

export function findTalukaByPin(bundle: IndiaMapBundle, pin: string): TalukaRecord | null {
  const clean = pin.trim();
  if (!/^\d{6}$/.test(clean)) return null;
  for (const [key, seed] of Object.entries(BENCHMARK_TALUKA_PROFILES)) {
    if (seed.samplePins.includes(clean)) {
      const [name, dist, state] = key.split("|");
      const idx = bundle.t.findIndex(
        (t) => t[0] === name && t[1] === dist && bundle.sn[t[2]] === state,
      );
      const tuple = idx >= 0 ? bundle.t[idx] : undefined;
      if (tuple) return tupleToTalukaRecord(tuple, idx, bundle.sn);
    }
  }
  return null;
}

export function searchTalukas(
  bundle: IndiaMapBundle,
  rawQuery: string,
  limit = 12,
): TalukaRecord[] {
  const q = rawQuery
    .replace(/\s*·\s*(Live|Pending)$/i, "")
    .trim()
    .toLowerCase();
  if (!q) return [];

  const pinHit = findTalukaByPin(bundle, q);
  if (pinHit) return [pinHit];

  const exact: TalukaRecord[] = [];
  const prefix: TalukaRecord[] = [];
  const partial: TalukaRecord[] = [];

  for (let i = 0; i < bundle.t.length; i++) {
    const tuple = bundle.t[i];
    if (!tuple) continue;
    const state = bundle.sn[tuple[2]] ?? "India";
    const nameLower = tuple[0].toLowerCase();
    const fullLower = `${tuple[0]} (${tuple[1]}, ${state})`.toLowerCase();

    if (fullLower === q || nameLower === q) {
      exact.push(tupleToTalukaRecord(tuple, i, bundle.sn));
    } else if (nameLower.startsWith(q)) {
      prefix.push(tupleToTalukaRecord(tuple, i, bundle.sn));
    } else if (fullLower.includes(q)) {
      partial.push(tupleToTalukaRecord(tuple, i, bundle.sn));
    }
  }

  return [...exact, ...prefix, ...partial].slice(0, limit);
}

export function computePointZoomBox(
  canvasX: number,
  canvasY: number,
): [number, number, number, number] {
  const w = 175;
  const h = 197;
  const vx = Math.max(0, Math.min(1100 - w, canvasX - w / 2));
  const vy = Math.max(0, Math.min(1240 - h, canvasY - h / 2));
  return [Math.round(vx), Math.round(vy), w, h];
}
