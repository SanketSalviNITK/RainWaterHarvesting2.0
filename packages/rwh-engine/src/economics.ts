import type {
  BomItem,
  EconomicsSummary,
  HarvestSummary,
  RechargePitSpec,
  RingWellOption,
  StrategyAdvice,
} from "@varsha/data-contracts";
import { CEA_GRID_CO2_KG_PER_KWH, CITATIONS, WATER_ENERGY_KWH_PER_KL } from "./constants.js";

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface EconomicsInput {
  harvest: HarvestSummary;
  strategy: StrategyAdvice;
  tankLitres: number;
  selectedRingWell?: RingWellOption;
  rechargePit: RechargePitSpec | null;
  annualUtilizedLitres: number;
  annualRebateInr: number;
  waterTariffInrPerKl: number;
}

/**
 * Generates an indicative Bill of Materials (BOM), INR cost range (-15% / mid / +20%),
 * payback period, and annual CO2 avoided (CEA India grid factor).
 */
export function calculateEconomics(input: EconomicsInput): EconomicsSummary {
  const {
    harvest,
    strategy,
    tankLitres,
    selectedRingWell,
    rechargePit,
    annualUtilizedLitres,
    annualRebateInr,
    waterTariffInrPerKl,
  } = input;

  const bom: BomItem[] = [];
  const sorRef = CITATIONS["SOR-IND"];

  // 1. Conveyance uPVC pipes (estimated 12 running meters per downpipe)
  const pipeLengthM = harvest.recommendedDownpipeCount * 12;
  const pipeUnitRate =
    harvest.recommendedDownpipeDiameterMm >= 160
      ? 480
      : harvest.recommendedDownpipeDiameterMm >= 110
        ? 320
        : 220;
  bom.push({
    code: "PIPE-UPVC",
    item: `uPVC rainwater conveyance pipe (${harvest.recommendedDownpipeDiameterMm} mm dia, with clamps & bends)`,
    quantity: pipeLengthM,
    unit: "m",
    unitRateMidInr: pipeUnitRate,
    totalMidInr: Math.round(pipeLengthM * pipeUnitRate),
    sourceReference: sorRef,
  });

  // 2. First-flush diverter assembly (1 per downpipe)
  bom.push({
    code: "FF-DIV",
    item: "First-flush diverter standpipe assembly with drain valve",
    quantity: harvest.recommendedDownpipeCount,
    unit: "nos",
    unitRateMidInr: 1800,
    totalMidInr: harvest.recommendedDownpipeCount * 1800,
    sourceReference: sorRef,
  });

  // 3. Inline PopUp / Dual-media RWH filter
  const filterCount = Math.max(1, Math.ceil(harvest.recommendedDownpipeCount / 2));
  bom.push({
    code: "FLT-INLINE",
    item: "Rainwater inline/PopUp dual-stage mesh & sand filter",
    quantity: filterCount,
    unit: "nos",
    unitRateMidInr: 6500,
    totalMidInr: filterCount * 6500,
    sourceReference: sorRef,
  });

  // 4. Storage tank / underground sump (if storing)
  if (strategy.recommendedMode === "store" || strategy.recommendedMode === "both") {
    const ratePerLitreInr = tankLitres <= 5000 ? 8.5 : 14.0; // HDPE overhead/surface vs RCC sump
    const tankType =
      tankLitres <= 5000
        ? "Food-grade HDPE storage tank with inlet/overflow fittings"
        : "Reinforced masonry/RCC underground rainwater sump";
    bom.push({
      code: "TANK-STOR",
      item: tankType,
      quantity: Math.round(tankLitres),
      unit: "L",
      unitRateMidInr: ratePerLitreInr,
      totalMidInr: Math.round(tankLitres * ratePerLitreInr),
      sourceReference: sorRef,
    });
  }

  // 5. Recharge structure (precast RCC ring well preferred per KSCST/BWSSB, else CGWB pit)
  if (
    strategy.rechargePermitted &&
    (strategy.recommendedMode === "recharge" || strategy.recommendedMode === "both")
  ) {
    if (selectedRingWell) {
      const rings = Math.ceil(selectedRingWell.designDepthM / 0.3); // standard 1 ft (0.3 m) precast rings
      const ratePerRing = selectedRingWell.diameterM >= 1.5 ? 1900 : 1350;
      bom.push({
        code: "RCH-RING",
        item: `Precast RCC recharge well rings (${selectedRingWell.diameterM} m dia × ${selectedRingWell.designDepthM} m depth, incl. excavation & cover slab)`,
        quantity: rings,
        unit: "rings",
        unitRateMidInr: ratePerRing,
        totalMidInr: Math.round(rings * ratePerRing),
        sourceReference: sorRef,
      });
    } else if (rechargePit) {
      bom.push({
        code: "RCH-PIT",
        item: "CGWB graded boulder-gravel-sand recharge pit (excavation + filter media)",
        quantity: round2(rechargePit.excavationVolumeM3),
        unit: "m³",
        unitRateMidInr: 2800,
        totalMidInr: Math.round(rechargePit.excavationVolumeM3 * 2800),
        sourceReference: sorRef,
      });
    }
  }

  const subtotalMaterials = bom.reduce((sum, item) => sum + item.totalMidInr, 0);
  const installationCost = Math.round(subtotalMaterials * 0.15);
  bom.push({
    code: "LAB-INST",
    item: "Plumbing, civil work, testing & commissioning (15% indicative)",
    quantity: 1,
    unit: "lump-sum",
    unitRateMidInr: installationCost,
    totalMidInr: installationCost,
    sourceReference: sorRef,
  });

  const capexMidInr = bom.reduce((sum, item) => sum + item.totalMidInr, 0);
  const capexMinInr = Math.round(capexMidInr * 0.85);
  const capexMaxInr = Math.round(capexMidInr * 1.2);

  const annualWaterSavingsInr = round2((annualUtilizedLitres / 1000) * waterTariffInrPerKl);
  const annualMaintenanceInr = Math.round(Math.max(500, capexMidInr * 0.02));
  const netAnnualBenefit = annualWaterSavingsInr + annualRebateInr - annualMaintenanceInr;
  const paybackYearsMid =
    netAnnualBenefit > 0 ? round2(capexMidInr / netAnnualBenefit) : null;

  const annualCo2SavedKg = round2(
    (annualUtilizedLitres / 1000) * WATER_ENERGY_KWH_PER_KL * CEA_GRID_CO2_KG_PER_KWH,
  );

  return {
    bom,
    capexMinInr,
    capexMidInr,
    capexMaxInr,
    annualWaterSavingsInr,
    annualRebateInr: round2(annualRebateInr),
    annualMaintenanceInr,
    paybackYearsMid,
    annualCo2SavedKg,
  };
}
