import type {
  BusinessProfile,
  InstallerQuote,
  QuoteRequest,
  RwhDesignOutput,
} from "@varsha/data-contracts";

/**
 * Clearly marked illustrative directory covering all 6 Phase 1–2 live states
 * (MH, KA, GJ, RJ, TN, KL) so the end-to-end Design -> RFQ -> Quote -> Job -> Review
 * workflow can be tested offline/locally prior to live Supabase provisioning.
 */
export const ILLUSTRATIVE_VERIFIED_BUSINESSES: readonly BusinessProfile[] = [
  {
    id: "biz-ka-blr-01",
    legalName: "Kaveri HydroCraft RWH Systems Pvt Ltd",
    tradeName: "Kaveri RingWell & RWH Pros",
    gstNumber: "29AABCK4821F1Z4",
    udyamNumber: "UDYAM-KR-03-0048120",
    verificationStatus: "verified",
    services: ["installer", "civil_contractor", "maintenance"],
    minJobInr: 18000,
    serviceArea: {
      label: "Bengaluru Urban, Rural & Ramanagara (75 km)",
      states: ["Karnataka"],
      districts: ["Bangalore Urban", "Bangalore Rural", "Tumkur", "Kolar"],
      centerLat: 12.97,
      centerLon: 77.59,
      radiusKm: 95,
    },
    catalogue: [
      {
        id: "cat-1",
        category: "filter",
        name: "KSCST-Style Wall-Mount PopUp Filter (SS-304)",
        specSummary: "Up to 250 m² roof, 300-micron SS mesh, zero-electricity",
        unitPriceInr: 6800,
        unit: "unit",
        inStock: true,
      },
      {
        id: "cat-2",
        category: "recharge_ring",
        name: "Precast RCC Hollow Recharge Ring (1.2 m dia × 0.5 m)",
        specSummary: "M30 vibrated RCC with collar joint — BWSSB Sec 72A compliant",
        unitPriceInr: 2950,
        unit: "ring",
        inStock: true,
      },
    ],
    completedJobsCount: 148,
    averageRating: 4.9,
    yearsExperience: 11,
    responseTimeHours: 4,
    kscstTrained: true,
    isIllustrativeDemo: true,
  },
  {
    id: "biz-ka-blr-02",
    legalName: "Deccan JalSanchay Engineering LLP",
    tradeName: "Deccan JalSanchay Solutions",
    gstNumber: "29AABCD7710H1Z2",
    udyamNumber: "UDYAM-KR-03-0091244",
    verificationStatus: "verified",
    services: ["installer", "filter_maker", "consultant"],
    minJobInr: 15000,
    serviceArea: {
      label: "South & Coastal Karnataka (220 km)",
      states: ["Karnataka"],
      districts: ["Bangalore Urban", "Mysore", "Udupi", "Dakshin Kannad", "Chitradurga"],
      centerLat: 13.02,
      centerLon: 77.55,
      radiusKm: 280,
    },
    catalogue: [
      {
        id: "cat-3",
        category: "first_flush",
        name: "Auto-Drain First-Flush Diverter (110 mm UPVC)",
        specSummary: "Float-ball chamber + slow trickle bleed valve (IS 15797)",
        unitPriceInr: 3200,
        unit: "unit",
        inStock: true,
      },
      {
        id: "cat-4",
        category: "tank",
        name: "Food-Grade Modular Underground Sump (10 kL)",
        specSummary: "Heavy-duty RCC/HDPE modular storage with inspection manhole",
        unitPriceInr: 44000,
        unit: "unit",
        inStock: true,
      },
    ],
    completedJobsCount: 92,
    averageRating: 4.7,
    yearsExperience: 8,
    responseTimeHours: 8,
    kscstTrained: true,
    isIllustrativeDemo: true,
  },
  {
    id: "biz-mh-pune-01",
    legalName: "Sahyadri Varsha Civil & Hydro Works Pvt Ltd",
    tradeName: "Sahyadri RWH & Recharge",
    gstNumber: "27AABCS5519K1Z7",
    udyamNumber: "UDYAM-MH-26-0052319",
    verificationStatus: "verified",
    services: ["installer", "civil_contractor", "consultant"],
    minJobInr: 20000,
    serviceArea: {
      label: "Pune, Satara, Raigarh & Mumbai MMR (180 km)",
      states: ["Maharashtra"],
      districts: ["Pune", "Satara", "Raigarh", "Greater Bombay", "Thane", "Nashik"],
      centerLat: 18.52,
      centerLon: 73.85,
      radiusKm: 220,
    },
    catalogue: [
      {
        id: "cat-5",
        category: "filter",
        name: "Vortex Dual-Stage Rain Filter (Up to 350 m²)",
        specSummary: "PMC 5% tax-rebate documentation included",
        unitPriceInr: 8200,
        unit: "unit",
        inStock: true,
      },
      {
        id: "cat-6",
        category: "recharge_ring",
        name: "Deccan Basalt Recharge Shaft + Precast Rings (3.5 m)",
        specSummary: "Excavation + graded river boulder & coarse sand bed",
        unitPriceInr: 24500,
        unit: "unit",
        inStock: true,
      },
    ],
    completedJobsCount: 215,
    averageRating: 4.8,
    yearsExperience: 13,
    responseTimeHours: 5,
    kscstTrained: true,
    isIllustrativeDemo: true,
  },
  {
    id: "biz-mh-pune-02",
    legalName: "Vidarbha & Deccan EcoWater Contractors",
    tradeName: "EcoWater Maharashtra RWH",
    gstNumber: "27AABCE3190M1Z1",
    udyamNumber: "UDYAM-MH-20-0038102",
    verificationStatus: "verified",
    services: ["installer", "plumber", "tank_maker", "maintenance"],
    minJobInr: 14000,
    serviceArea: {
      label: "Maharashtra Statewide (Pune, Nagpur, Nashik, Solapur)",
      states: ["Maharashtra"],
      districts: ["Pune", "Nagpur", "Nashik", "Solapur", "Aurangabad", "Kolhapur"],
      centerLat: 19.75,
      centerLon: 75.71,
      radiusKm: 450,
    },
    catalogue: [
      {
        id: "cat-7",
        category: "gutter",
        name: "UV-Stabilized Half-Round UPVC Roof Gutter",
        specSummary: "140 mm heavy monsoon profile with stainless brackets",
        unitPriceInr: 420,
        unit: "m",
        inStock: true,
      },
    ],
    completedJobsCount: 104,
    averageRating: 4.6,
    yearsExperience: 7,
    responseTimeHours: 10,
    kscstTrained: false,
    isIllustrativeDemo: true,
  },
  {
    id: "biz-gj-rj-01",
    legalName: "Maru-Saurashtra Tanka & Recharge Engineers",
    tradeName: "JalDhar West India RWH",
    gstNumber: "24AABCJ8120N1Z9",
    udyamNumber: "UDYAM-GJ-22-0019284",
    verificationStatus: "verified",
    services: ["installer", "tank_maker", "civil_contractor"],
    minJobInr: 18000,
    serviceArea: {
      label: "Gujarat & Rajasthan (Surat, Ahmedabad, Jaipur, Jodhpur)",
      states: ["Gujarat", "Rajasthan"],
      districts: ["Surat", "Jaipur", "Jodhpur", "Jaisalmer", "Udaipur", "Rajkot"],
      centerLat: 24.58,
      centerLon: 73.71,
      radiusKm: 520,
    },
    catalogue: [
      {
        id: "cat-8",
        category: "tank",
        name: "Insulated Underground Ferro-Cement Tanka (15 kL)",
        specSummary: "Zero-evaporation arid-zone potable storage (RJ/GJ)",
        unitPriceInr: 58000,
        unit: "unit",
        inStock: true,
      },
    ],
    completedJobsCount: 131,
    averageRating: 4.8,
    yearsExperience: 12,
    responseTimeHours: 6,
    kscstTrained: true,
    isIllustrativeDemo: true,
  },
  {
    id: "biz-tn-kl-01",
    legalName: "Coromandel & Malabar RainCare Pvt Ltd",
    tradeName: "RainCare South (TN & Kerala)",
    gstNumber: "33AABCR6204P1Z6",
    udyamNumber: "UDYAM-TN-02-0071904",
    verificationStatus: "verified",
    services: ["installer", "filter_maker", "maintenance"],
    minJobInr: 15000,
    serviceArea: {
      label: "Tamil Nadu & Kerala (Chennai, Coimbatore, Kochi)",
      states: ["Tamil Nadu", "Kerala"],
      districts: ["Chennai", "Coimbatore", "Madurai", "Ernakulam", "Thiruvananthapuram"],
      centerLat: 11.12,
      centerLon: 78.65,
      radiusKm: 420,
    },
    catalogue: [
      {
        id: "cat-9",
        category: "filter",
        name: "High-Flow Coastal Monsoon Leaf-Screen & Sand Filter",
        specSummary: "Sized for 120 mm/hr Chennai NE & Kerala SW bursts",
        unitPriceInr: 7400,
        unit: "unit",
        inStock: true,
      },
    ],
    completedJobsCount: 176,
    averageRating: 4.9,
    yearsExperience: 14,
    responseTimeHours: 4,
    kscstTrained: true,
    isIllustrativeDemo: true,
  },
];

export interface LocalMatchedBusiness {
  business: BusinessProfile;
  distanceKm: number;
  matchScore: number;
  matchReason: string;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

export function matchLocalBusinesses(
  businesses: readonly BusinessProfile[],
  stateName: string,
  districtName: string,
  lat: number,
  lon: number,
): LocalMatchedBusiness[] {
  const matches: LocalMatchedBusiness[] = [];
  for (const biz of businesses) {
    if (biz.verificationStatus !== "verified") continue;
    const distKm = haversineKm(lat, lon, biz.serviceArea.centerLat, biz.serviceArea.centerLon);
    const inRadius = distKm <= biz.serviceArea.radiusKm;
    const stateMatch = biz.serviceArea.states.includes(stateName);
    const districtMatch = biz.serviceArea.districts.some(
      (d) => d.toLowerCase() === districtName.toLowerCase(),
    );
    if (!inRadius && !stateMatch) continue;
    let score = 55;
    if (districtMatch) score += 24;
    else if (inRadius) score += 16;
    else score += 8;
    score += Math.round(biz.averageRating * 3.5);
    if (biz.kscstTrained) score += 5;

    matches.push({
      business: biz,
      distanceKm: distKm,
      matchScore: Math.min(100, score),
      matchReason: districtMatch
        ? `Direct coverage in ${districtName} (${distKm} km from hub)`
        : inRadius
          ? `Within ${biz.serviceArea.radiusKm} km service polygon (${distKm} km)`
          : `Statewide coverage in ${stateName}`,
    });
  }
  return matches.sort((a, b) => b.matchScore - a.matchScore || a.distanceKm - b.distanceKm);
}

/**
 * Generates realistic, line-item quotes anchored to @varsha/rwh-engine's SOR CAPEX
 * for each targeted business so the homeowner can compare quotes side-by-side immediately.
 */
export function generateIllustrativeQuotesForRfq(
  rfq: QuoteRequest,
  targetedBusinesses: readonly BusinessProfile[],
  design: RwhDesignOutput,
): InstallerQuote[] {
  const baseMid = Math.max(18000, design.economics.capexMidInr);
  const validDate = new Date(Date.now() + 21 * 86400 * 1000).toISOString().slice(0, 10);

  return targetedBusinesses.map((biz, idx) => {
    const multiplier = idx === 0 ? 0.94 : idx === 1 ? 1.03 : 0.98;
    const conveyance = Math.round(baseMid * 0.16 * multiplier);
    const filter = Math.round(baseMid * 0.14 * multiplier);
    const storage = Math.round(baseMid * 0.44 * multiplier);
    const recharge = Math.round(baseMid * 0.26 * multiplier);
    const total = conveyance + filter + storage + recharge;

    return {
      id: `qt-${rfq.id}-${idx + 1}`,
      quoteRequestId: rfq.id,
      businessId: biz.id,
      businessTradeName: biz.tradeName,
      lineItems: [
        { label: "UPVC Gutters, Downpipes & First-Flush Chamber", amountInr: conveyance },
        { label: biz.kscstTrained ? "KSCST PopUp SS-304 Wall Filter" : "Dual-Stage Vortex Filter", amountInr: filter },
        {
          label: `Storage Sump (${Math.round(rfq.recommendedTankLitres).toLocaleString("en-IN")} L) & Manhole`,
          amountInr: storage,
        },
        { label: `Precast RCC Ring Recharge Well (${rfq.ringWellSpecLabel}) & Civil Work`, amountInr: recharge },
      ],
      totalInr: total,
      estDays: idx === 0 ? 6 : idx === 1 ? 4 : 5,
      warrantyMonths: biz.kscstTrained ? 36 : 24,
      filterBrand: biz.kscstTrained ? "KSCST PopUp SS-304" : "Vortex 300-Micron",
      validUntil: validDate,
      status: "submitted",
    };
  });
}
