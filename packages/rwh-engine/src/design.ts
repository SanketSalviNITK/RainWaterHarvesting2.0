import {
  RwhDesignInputSchema,
  RwhDesignOutputSchema,
  type CalculationExplanation,
  type RwhDesignInput,
  type RwhDesignOutput,
} from "@varsha/data-contracts";
import { evaluateBylaw } from "./bylaws.js";
import { CEA_GRID_CO2_KG_PER_KWH, CITATIONS, ENGINE_VERSION } from "./constants.js";
import { calculateEconomics } from "./economics.js";
import { calculateHarvest } from "./harvest.js";
import {
  calculateBwssbCapacityLitres,
  calculateRechargePitSpec,
  calculateRingWellOptions,
  calculateSumpDimensionOptions,
  evaluateStrategy,
} from "./structures.js";
import {
  buildMonthlyDemandSeries,
  recommendTankSizeLitres,
  resolveDailyDemandLitres,
  simulateTwoYearMonthlyBalance,
} from "./water-balance.js";

/**
 * Pure, deterministic top-level Rainwater Harvesting design engine.
 * Validates inputs via Zod, runs hydrology, 2-year water balance, KSCST/CGWB
 * structure sizing, bylaw checks, economics, and attaches transparent citations.
 */
export function designRwhSystem(rawInput: RwhDesignInput): RwhDesignOutput {
  const input = RwhDesignInputSchema.parse(rawInput);

  const harvest = calculateHarvest(input);
  const strategy = evaluateStrategy(input);
  const bylaw = evaluateBylaw(input);

  const dailyDemandLitres = resolveDailyDemandLitres(
    input.occupants,
    input.demandTier,
    input.customLpcd,
  );
  const monthlyDemandLitres = buildMonthlyDemandSeries(dailyDemandLitres);

  const bwssbReferenceCapacity = calculateBwssbCapacityLitres(
    input.roofAreaM2,
    input.pavedOpenAreaM2,
  );
  const recommendedTankLitres = recommendTankSizeLitres({
    monthlyInflowLitres: harvest.monthlyNetHarvestLitres,
    monthlyDemandLitres,
    minimumStatutoryLitres: Math.max(bylaw.minimumRequiredCapacityLitres, 1000),
  });

  const activeTankLitres = input.selectedTankLitres ?? recommendedTankLitres;
  const waterBalance = simulateTwoYearMonthlyBalance({
    monthlyInflowLitres: harvest.monthlyNetHarvestLitres,
    monthlyDemandLitres,
    tankCapacityLitres: activeTankLitres,
  });

  const sumpDimensionOptions = calculateSumpDimensionOptions(activeTankLitres);
  const ringWellTargetLitres = Math.max(bwssbReferenceCapacity, 2000);
  const ringWellOptions = calculateRingWellOptions(ringWellTargetLitres);

  const rechargePit = strategy.rechargePermitted
    ? calculateRechargePitSpec({
        roofAreaM2: input.roofAreaM2,
        runoffCoefficient: harvest.runoffCoefficient,
        designIntensityMmPerHr: input.designIntensityMmPerHr,
        soilGroup: input.soilGroup,
      })
    : null;

  // Pick 1.2 m (4 ft) precast ring well as default BOM recharge option when recharge is enabled
  const defaultRingWell = ringWellOptions.find((w) => w.diameterM === 1.2) ?? ringWellOptions[0];

  // Utilized water = direct tank supply + recharged overflow (when recharge permitted)
  const annualUtilizedLitres = strategy.rechargePermitted
    ? waterBalance.annualSuppliedLitres + waterBalance.annualOverflowLitres
    : waterBalance.annualSuppliedLitres;

  const economics = calculateEconomics({
    harvest,
    strategy,
    tankLitres: activeTankLitres,
    selectedRingWell: defaultRingWell,
    rechargePit,
    annualUtilizedLitres,
    annualRebateInr: bylaw.estimatedAnnualRebateInr,
    waterTariffInrPerKl: input.waterTariffInrPerKl,
  });

  const explanations: CalculationExplanation[] = [
    {
      id: "net-roof-harvest",
      title: "Net Annual Rooftop Harvest",
      formula: "V_net = (A_roof × R_annual × C) − FirstFlushLoss",
      inputs: {
        roofAreaM2: input.roofAreaM2,
        annualRainfallMm: harvest.annualRainfallMm,
        runoffCoefficient: harvest.runoffCoefficient,
        firstFlushMm: input.firstFlushMm,
        firstFlushLossLitres: harvest.firstFlushLossLitres,
      },
      result: harvest.netRoofHarvestLitres,
      unit: "litres/year",
      citationId: "IS-15797",
      citationText: CITATIONS["IS-15797"],
      datasetVersion: input.dataVersions["rainfall"],
    },
    {
      id: "peak-runoff",
      title: "Peak Roof Runoff (Rational Method)",
      formula: "Q_peak (L/s) = (C × i × A_roof) / 3600",
      inputs: {
        runoffCoefficient: harvest.runoffCoefficient,
        designIntensityMmPerHr: input.designIntensityMmPerHr,
        roofAreaM2: input.roofAreaM2,
      },
      result: harvest.peakRunoffLitresPerSec,
      unit: "L/s",
      citationId: "IS-15797",
      citationText: CITATIONS["IS-15797"],
    },
    {
      id: "tank-water-balance",
      title: "2-Year Cyclic Tank Water Balance & Reliability",
      formula: "V_t = clamp(V_{t-1} + Inflow_t − Demand_t, 0, Capacity); Year-2 steady state",
      inputs: {
        tankCapacityLitres: activeTankLitres,
        dailyDemandLitres,
        annualDemandLitres: waterBalance.annualDemandLitres,
        year1EndVolumeLitres: waterBalance.year1EndVolumeLitres,
        year2EndVolumeLitres: waterBalance.year2EndVolumeLitres,
      },
      result: waterBalance.volumetricReliabilityPct,
      unit: "% demand met",
      citationId: "APPROPEDIA-WB",
      citationText: CITATIONS["APPROPEDIA-WB"],
    },
    {
      id: "kscst-ring-well",
      title: "KSCST / BWSSB Recharge Well Sizing",
      formula: "X = 20×A_roof + 10×A_paved; h = max(3.0 m, (X/1000) / (π × (d/2)²))",
      inputs: {
        roofAreaM2: input.roofAreaM2,
        pavedOpenAreaM2: input.pavedOpenAreaM2,
        stipulatedCapacityLitres: bwssbReferenceCapacity,
        referenceDiameterM: defaultRingWell?.diameterM ?? 1.2,
      },
      result: defaultRingWell?.designDepthM ?? 3.0,
      unit: "m depth",
      citationId: "KSCST-TW",
      citationText: CITATIONS["KSCST-TW"],
    },
    {
      id: "co2-avoided",
      title: "Annual CO2 Emissions Avoided",
      formula: "CO2 (kg/yr) = (Utilized_L / 1000) × 1.0 kWh/kL × 0.727 kg CO2/kWh",
      inputs: {
        annualUtilizedLitres,
        gridEmissionFactorKgPerKwh: CEA_GRID_CO2_KG_PER_KWH,
      },
      result: economics.annualCo2SavedKg,
      unit: "kg CO2/year",
      citationId: "CEA-CO2",
      citationText: CITATIONS["CEA-CO2"],
    },
  ];

  return RwhDesignOutputSchema.parse({
    engineVersion: ENGINE_VERSION,
    dataVersions: input.dataVersions,
    harvest,
    strategy,
    recommendedTankLitres,
    waterBalance,
    sumpDimensionOptions,
    ringWellOptions,
    rechargePit,
    bylaw,
    economics,
    explanations,
  });
}
