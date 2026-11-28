import {
  K_ANONYMITY_MIN_INSTALLATIONS,
  filterPublicKAnonymousAggregates,
} from "@varsha/data-contracts";
import { NextResponse } from "next/server";
import { CSR_FUNDING_PROJECTS, RAW_WARD_IMPACT_AGGREGATES } from "../../../../lib/ecosystem-seed";

export const dynamic = "force-static";

/**
 * GET /api/v1/impact
 * Statically exported Open-Data endpoint returning DPDP-compliant k-anonymised RWH impact aggregates.
 */
export function GET() {
  const publicWards = filterPublicKAnonymousAggregates(RAW_WARD_IMPACT_AGGREGATES);
  const suppressedCount = RAW_WARD_IMPACT_AGGREGATES.length - publicWards.length;

  const totals = publicWards.reduce(
    (acc, row) => ({
      installations: acc.installations + row.installationCount,
      estLitresSaved: acc.estLitresSaved + row.estLitresSaved,
      estCo2KgSaved: acc.estCo2KgSaved + row.estCo2KgSaved,
    }),
    { installations: 0, estLitresSaved: 0, estCo2KgSaved: 0 },
  );

  return NextResponse.json({
    apiVersion: "1.0",
    consultancy: "https://onlysanket.in",
    privacyGuarantee: `DPDP Act 2023 k-anonymity applied (min ${K_ANONYMITY_MIN_INSTALLATIONS} installations per unit; ${suppressedCount} sparse unit suppressed)`,
    citations: {
      co2Factor: "CEA CO2 Baseline Database v20 (0.727 kg CO2/kWh @ 1.0 kWh/kL pumping)",
      groundwater: "CGWB National Compilation on Dynamic Ground Water Resources 2024 (IN-GRES)",
    },
    totals,
    wards: publicWards,
    csrPriorityProjectsCount: CSR_FUNDING_PROJECTS.length,
  });
}
