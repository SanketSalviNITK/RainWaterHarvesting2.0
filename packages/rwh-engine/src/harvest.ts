import type { HarvestSummary, ParsedRwhDesignInput } from "@varsha/data-contracts";
import { RUNOFF_COEFFICIENTS } from "./constants.js";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Estimates rainy-day counts when the caller provides only monthly rainfall totals.
 * Uses a conservative 15 mm average depth per rain event (bounded 0..25 days/month).
 */
export function estimateMonthlyRainyDays(monthlyRainfallMm: readonly number[]): number[] {
  return monthlyRainfallMm.map((mm) => {
    if (mm <= 0) return 0;
    return Math.min(25, Math.max(1, Math.round(mm / 15)));
  });
}

/**
 * Computes rooftop & paved-area rainwater harvest potential, first-flush losses,
 * and Rational Method peak discharge + downpipe sizing (IS 15797:2008 & KSCST).
 */
export function calculateHarvest(input: ParsedRwhDesignInput): HarvestSummary {
  const runoffCoeff = input.runoffCoefficientOverride ?? RUNOFF_COEFFICIENTS[input.roofMaterial];
  const pavedCoeff = RUNOFF_COEFFICIENTS.paved_open;
  const rainyDays = input.monthlyRainyDays ?? estimateMonthlyRainyDays(input.monthlyRainfallMm);

  let annualRainfallMm = 0;
  let grossRoofHarvestLitres = 0;
  let firstFlushLossLitres = 0;
  let pavedOpenHarvestLitres = 0;
  const monthlyNetHarvestLitres: number[] = [];

  for (let m = 0; m < 12; m++) {
    const rainMm = input.monthlyRainfallMm[m] ?? 0;
    const events = rainyDays[m] ?? 0;
    annualRainfallMm += rainMm;

    const grossMonthRoof = input.roofAreaM2 * rainMm * runoffCoeff;
    const ffMonth = Math.min(grossMonthRoof, input.roofAreaM2 * input.firstFlushMm * events);
    const netMonthRoof = Math.max(0, grossMonthRoof - ffMonth);
    const monthPaved = input.pavedOpenAreaM2 * rainMm * pavedCoeff;

    grossRoofHarvestLitres += grossMonthRoof;
    firstFlushLossLitres += ffMonth;
    pavedOpenHarvestLitres += monthPaved;
    monthlyNetHarvestLitres.push(round2(netMonthRoof));
  }

  const netRoofHarvestLitres = Math.max(0, grossRoofHarvestLitres - firstFlushLossLitres);
  const totalNetHarvestLitres = netRoofHarvestLitres + pavedOpenHarvestLitres;

  // Rational Method peak runoff (L/s): Q = C * i (mm/hr) * A (m²) / 3600
  const peakRunoffLitresPerSec =
    (runoffCoeff * input.designIntensityMmPerHr * input.roofAreaM2) / 3600;

  let recommendedDownpipeDiameterMm = 110;
  let maxAreaPerPipeM2 = 100;
  if (input.roofAreaM2 <= 40 && peakRunoffLitresPerSec <= 1.0) {
    recommendedDownpipeDiameterMm = 75;
    maxAreaPerPipeM2 = 40;
  } else if (input.roofAreaM2 > 200 || peakRunoffLitresPerSec > 4.0) {
    recommendedDownpipeDiameterMm = 160;
    maxAreaPerPipeM2 = 250;
  }

  const recommendedDownpipeCount = Math.max(1, Math.ceil(input.roofAreaM2 / maxAreaPerPipeM2));
  const firstFlushDiverterLitres = round2(
    Math.max(input.roofAreaM2 * 0.25, input.roofAreaM2 * input.firstFlushMm),
  );

  return {
    annualRainfallMm: round2(annualRainfallMm),
    runoffCoefficient: runoffCoeff,
    grossRoofHarvestLitres: round2(grossRoofHarvestLitres),
    firstFlushLossLitres: round2(firstFlushLossLitres),
    netRoofHarvestLitres: round2(netRoofHarvestLitres),
    pavedOpenHarvestLitres: round2(pavedOpenHarvestLitres),
    totalNetHarvestLitres: round2(totalNetHarvestLitres),
    monthlyNetHarvestLitres,
    peakRunoffLitresPerSec: round2(peakRunoffLitresPerSec),
    recommendedDownpipeDiameterMm,
    recommendedDownpipeCount,
    firstFlushDiverterLitres,
  };
}
