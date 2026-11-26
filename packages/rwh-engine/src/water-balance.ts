import type { MonthlyBalanceStep, WaterBalanceResult } from "@varsha/data-contracts";
import { DAYS_IN_MONTH, DEMAND_LPCD_BY_TIER, STANDARD_TANK_SIZES_LITRES } from "./constants.js";
import type { DemandTier } from "@varsha/data-contracts";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function resolveDailyDemandLitres(
  occupants: number,
  demandTier: DemandTier,
  customLpcd?: number,
): number {
  const lpcd =
    demandTier === "custom" ? (customLpcd ?? DEMAND_LPCD_BY_TIER.non_potable_reuse) : DEMAND_LPCD_BY_TIER[demandTier];
  return round2(occupants * lpcd);
}

export function buildMonthlyDemandSeries(dailyDemandLitres: number): number[] {
  return DAYS_IN_MONTH.map((days) => round2(dailyDemandLitres * days));
}

export interface TwoYearBalanceInput {
  monthlyInflowLitres: readonly number[];
  monthlyDemandLitres: readonly number[];
  tankCapacityLitres: number;
  startFull?: boolean;
}

/**
 * Runs a 2-year cyclic monthly tank water-balance simulation adapted from the
 * project's `rainwatercalcs` spreadsheet (Appropedia / To Catch the Rain).
 * Year 2 steady-state metrics detect multi-year attrition and true reliability.
 */
export function simulateTwoYearMonthlyBalance(input: TwoYearBalanceInput): WaterBalanceResult {
  const { monthlyInflowLitres, monthlyDemandLitres, tankCapacityLitres, startFull = true } = input;
  const steps: MonthlyBalanceStep[] = [];
  let volume = startFull ? tankCapacityLitres : 0;

  let year1EndVolumeLitres = 0;
  let year2EndVolumeLitres = 0;

  // Report steady-state Year 2 totals for annual reliability & overflow metrics
  let year2Demand = 0;
  let year2Supplied = 0;
  let year2Overflow = 0;
  let year2Deficit = 0;
  let year2MonthsMet = 0;
  let anyDeficitAcrossTwoYears = false;

  for (const year of [1, 2] as const) {
    for (let m = 0; m < 12; m++) {
      const inflow = monthlyInflowLitres[m] ?? 0;
      const demand = monthlyDemandLitres[m] ?? 0;
      const startVolume = volume;
      const raw = startVolume + inflow - demand;

      const overflow = raw > tankCapacityLitres ? raw - tankCapacityLitres : 0;
      const deficit = raw < 0 ? -raw : 0;
      const endVolume = Math.min(tankCapacityLitres, Math.max(0, raw));

      if (deficit > 0) {
        anyDeficitAcrossTwoYears = true;
      }

      if (year === 2) {
        year2Demand += demand;
        year2Supplied += Math.max(0, demand - deficit);
        year2Overflow += overflow;
        year2Deficit += deficit;
        if (deficit === 0) {
          year2MonthsMet += 1;
        }
      }

      steps.push({
        year,
        monthIndex: m,
        inflowLitres: round2(inflow),
        demandLitres: round2(demand),
        startVolumeLitres: round2(startVolume),
        endVolumeLitres: round2(endVolume),
        overflowLitres: round2(overflow),
        deficitLitres: round2(deficit),
      });

      volume = endVolume;
    }

    if (year === 1) {
      year1EndVolumeLitres = round2(volume);
    } else {
      year2EndVolumeLitres = round2(volume);
    }
  }

  const hasAttrition = year2EndVolumeLitres + 1e-6 < year1EndVolumeLitres;
  const volumetricReliabilityPct =
    year2Demand > 0 ? round2((year2Supplied / year2Demand) * 100) : 100;
  const timeReliabilityPct = round2((year2MonthsMet / 12) * 100);

  let sustainabilityStatus: WaterBalanceResult["sustainabilityStatus"] = "sustainable_supply";
  if (hasAttrition) {
    sustainabilityStatus = "unsustainable_attrition";
  } else if (anyDeficitAcrossTwoYears) {
    sustainabilityStatus = "seasonal_deficit";
  }

  return {
    tankCapacityLitres: round2(tankCapacityLitres),
    annualDemandLitres: round2(year2Demand),
    annualSuppliedLitres: round2(year2Supplied),
    annualOverflowLitres: round2(year2Overflow),
    annualDeficitLitres: round2(year2Deficit),
    volumetricReliabilityPct,
    timeReliabilityPct,
    year1EndVolumeLitres,
    year2EndVolumeLitres,
    hasAttrition,
    sustainabilityStatus,
    steps,
  };
}

/**
 * Recommends a practical tank size (litres) that meets statutory minimums and
 * captures high marginal reliability without excessive oversizing.
 */
export function recommendTankSizeLitres(params: {
  monthlyInflowLitres: readonly number[];
  monthlyDemandLitres: readonly number[];
  minimumStatutoryLitres: number;
}): number {
  const { monthlyInflowLitres, monthlyDemandLitres, minimumStatutoryLitres } = params;
  const annualInflow = monthlyInflowLitres.reduce((acc, v) => acc + v, 0);
  const floorLitres = Math.max(1000, Math.ceil(minimumStatutoryLitres / 500) * 500);

  // Practical upper cap: ~35% of annual harvestable volume (avoids uneconomical giant cisterns)
  const economicCap = Math.max(floorLitres, Math.ceil((annualInflow * 0.35) / 1000) * 1000);
  const candidates = Array.from(
    new Set([
      floorLitres,
      ...STANDARD_TANK_SIZES_LITRES.filter((s) => s >= floorLitres && s <= economicCap),
    ]),
  ).sort((a, b) => a - b);

  let bestTank = candidates[0] ?? floorLitres;
  let prevSupplied = -1;

  for (const candidate of candidates) {
    const sim = simulateTwoYearMonthlyBalance({
      monthlyInflowLitres,
      monthlyDemandLitres,
      tankCapacityLitres: candidate,
    });

    if (sim.volumetricReliabilityPct >= 85) {
      return candidate;
    }

    // Stop scaling up when marginal gain drops below 2 litres supplied per extra 1 litre of tank
    if (prevSupplied >= 0) {
      const deltaTank = candidate - bestTank;
      const deltaSupplied = sim.annualSuppliedLitres - prevSupplied;
      if (deltaTank > 0 && deltaSupplied / deltaTank < 2.0) {
        return bestTank;
      }
    }

    bestTank = candidate;
    prevSupplied = sim.annualSuppliedLitres;
  }

  return bestTank;
}
