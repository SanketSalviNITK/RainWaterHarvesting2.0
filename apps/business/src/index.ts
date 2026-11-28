import {
  BusinessProfileSchema,
  validateIndianGstin,
  validateUdyamNumber,
  type BusinessProfile,
  type InstallerQuote,
  type QuoteRequest,
} from "@varsha/data-contracts";

export interface MatchCriteria {
  stateName: string;
  districtName: string;
  lat: number;
  lon: number;
  estimatedCapexInr: number;
}

export interface MatchedBusiness {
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

/**
 * Spatial + capability matcher linking a user's RWH design to verified local businesses.
 */
export function matchBusinessesForDesign(
  businesses: readonly BusinessProfile[],
  criteria: MatchCriteria,
): MatchedBusiness[] {
  const results: MatchedBusiness[] = [];

  for (const biz of businesses) {
    if (biz.verificationStatus !== "verified") continue;
    const distKm = haversineKm(
      criteria.lat,
      criteria.lon,
      biz.serviceArea.centerLat,
      biz.serviceArea.centerLon,
    );
    const inRadius = distKm <= biz.serviceArea.radiusKm;
    const stateMatch = biz.serviceArea.states.includes(criteria.stateName);
    const districtMatch = biz.serviceArea.districts.some(
      (d) => d.toLowerCase() === criteria.districtName.toLowerCase(),
    );

    if (!inRadius && !stateMatch) continue;

    let score = 50;
    if (districtMatch) score += 25;
    else if (inRadius) score += 18;
    else if (stateMatch) score += 8;

    score += Math.round(biz.averageRating * 4);
    if (biz.kscstTrained) score += 6;
    if (criteria.estimatedCapexInr >= biz.minJobInr) score += 4;

    const matchReason = districtMatch
      ? `Covers ${criteria.districtName} directly (${distKm} km from hub)`
      : inRadius
        ? `Within ${biz.serviceArea.radiusKm} km service polygon (${distKm} km away)`
        : `Serves ${criteria.stateName} statewide`;

    results.push({
      business: biz,
      distanceKm: distKm,
      matchScore: Math.min(100, score),
      matchReason,
    });
  }

  return results.sort((a, b) => b.matchScore - a.matchScore || a.distanceKm - b.distanceKm);
}

export interface QuoteComparisonRow {
  quote: InstallerQuote;
  deltaVsEnginePct: number;
  costPerKlStorageInr: number;
  badges: string[];
}

/**
 * Ranks submitted quotes transparently against @varsha/rwh-engine SOR benchmark.
 */
export function compareSubmittedQuotes(
  quotes: readonly InstallerQuote[],
  rfq: QuoteRequest,
): QuoteComparisonRow[] {
  if (quotes.length === 0) return [];
  const minTotal = Math.min(...quotes.map((q) => q.totalInr));
  const minDays = Math.min(...quotes.map((q) => q.estDays));
  const maxWarranty = Math.max(...quotes.map((q) => q.warrantyMonths));

  return [...quotes]
    .sort((a, b) => a.totalInr - b.totalInr)
    .map((quote) => {
      const deltaVsEnginePct =
        rfq.engineCapexMidInr > 0
          ? Math.round(((quote.totalInr - rfq.engineCapexMidInr) / rfq.engineCapexMidInr) * 100)
          : 0;
      const costPerKlStorageInr = Math.round(
        quote.totalInr / Math.max(1, rfq.recommendedTankLitres / 1000),
      );
      const badges: string[] = [];
      if (quote.totalInr === minTotal) badges.push("Lowest Price");
      if (quote.estDays === minDays) badges.push("Fastest Install");
      if (quote.warrantyMonths === maxWarranty && maxWarranty >= 24) badges.push("Longest Warranty");
      return { quote, deltaVsEnginePct, costPerKlStorageInr, badges };
    });
}

export interface OnboardingPayload {
  legalName: string;
  tradeName: string;
  gstNumber?: string;
  udyamNumber?: string;
  state: string;
  district: string;
  radiusKm: number;
  services: BusinessProfile["services"];
  kscstTrained: boolean;
}

export function validateBusinessOnboarding(payload: OnboardingPayload): {
  ok: boolean;
  errors: string[];
  profile?: BusinessProfile;
} {
  const errors: string[] = [];
  if (!payload.gstNumber && !payload.udyamNumber) {
    errors.push("Provide at least one verifiable Indian credential: GSTIN or Udyam MSME ID.");
  }
  if (payload.gstNumber) {
    const g = validateIndianGstin(payload.gstNumber);
    if (!g.valid && g.error) errors.push(g.error);
  }
  if (payload.udyamNumber) {
    const u = validateUdyamNumber(payload.udyamNumber);
    if (!u.valid && u.error) errors.push(u.error);
  }
  if (errors.length > 0) return { ok: false, errors };

  const parsed = BusinessProfileSchema.safeParse({
    id: `biz-onboard-${Date.now()}`,
    legalName: payload.legalName.trim(),
    tradeName: payload.tradeName.trim(),
    gstNumber: payload.gstNumber ? payload.gstNumber.trim().toUpperCase() : undefined,
    udyamNumber: payload.udyamNumber ? payload.udyamNumber.trim().toUpperCase() : undefined,
    verificationStatus: "pending",
    services: payload.services,
    minJobInr: 15000,
    serviceArea: {
      label: `${payload.district}, ${payload.state}`,
      states: [payload.state],
      districts: [payload.district],
      centerLat: 18.52,
      centerLon: 73.85,
      radiusKm: Math.max(10, Math.min(500, payload.radiusKm)),
    },
    catalogue: [],
    completedJobsCount: 0,
    averageRating: 0,
    yearsExperience: 1,
    responseTimeHours: 24,
    kscstTrained: payload.kscstTrained,
    isIllustrativeDemo: false,
  });

  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.map((i) => i.message) };
  }
  return { ok: true, errors: [], profile: parsed.data };
}
