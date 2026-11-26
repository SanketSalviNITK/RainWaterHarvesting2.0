import { z } from "zod";
import {
  BuildingStatusSchema,
  CalculationExplanationSchema,
  DataVersionMapSchema,
  DemandTierSchema,
  GroundwaterCategorySchema,
  HydrologicSoilGroupSchema,
  JurisdictionCodeSchema,
  RoofMaterialSchema,
  StrategyModeSchema,
} from "./common.js";

export const MonthlyRainfallMmSchema = z
  .array(z.number().nonnegative().finite())
  .length(12, "Monthly rainfall must contain exactly 12 values (Jan–Dec)");
export type MonthlyRainfallMm = z.infer<typeof MonthlyRainfallMmSchema>;

export const RwhDesignInputSchema = z.object({
  /** Horizontal projected roof plan area in m² (IS 15797 / KSCST). */
  roofAreaM2: z.number().positive().max(1_000_000),
  /** Optional paved open courtyard/driveway area in m². */
  pavedOpenAreaM2: z.number().nonnegative().max(1_000_000).default(0),
  /** Total plot / sital area in m² (defaults to roof + paved if omitted). */
  plotAreaM2: z.number().positive().max(2_000_000).optional(),
  roofMaterial: RoofMaterialSchema.default("flat_rcc"),
  /** Optional override for runoff coefficient (0 < C <= 1). */
  runoffCoefficientOverride: z.number().gt(0).lte(1).optional(),
  /** Monthly rainfall totals in mm (Jan–Dec). */
  monthlyRainfallMm: MonthlyRainfallMmSchema,
  /** Optional monthly rainy-day counts (Jan–Dec) used for first-flush loss. */
  monthlyRainyDays: z.array(z.number().int().nonnegative().max(31)).length(12).optional(),
  /** First-flush depth diverted per qualifying rain event in mm (IS 15797: 1.0–2.0 mm). */
  firstFlushMm: z.number().nonnegative().max(5).default(1.0),
  /** Peak design rainfall intensity in mm/hr for Rational Method gutter/pipe sizing. */
  designIntensityMmPerHr: z.number().positive().max(300).default(75),
  /** Number of residents / occupants. */
  occupants: z.number().int().positive().max(100_000).default(4),
  demandTier: DemandTierSchema.default("non_potable_reuse"),
  /** Required when demandTier === "custom" (litres per person per day). */
  customLpcd: z.number().positive().max(1000).optional(),
  /** Optional user-selected tank size in litres (to test what-if slider scenarios). */
  selectedTankLitres: z.number().positive().max(10_000_000).optional(),
  /** Hydrogeological & site conditions. */
  groundwaterCategory: GroundwaterCategorySchema.default("semi_critical"),
  postMonsoonWaterDepthM: z.number().nonnegative().max(300).default(8.0),
  soilGroup: HydrologicSoilGroupSchema.default("B"),
  shallowHardRock: z.boolean().default(false),
  waterloggingProne: z.boolean().default(false),
  groundwaterContaminated: z.boolean().default(false),
  /** Regulatory & economic context. */
  jurisdiction: JurisdictionCodeSchema.default("INDIA_MBBL_GENERAL"),
  buildingStatus: BuildingStatusSchema.default("new_or_post_2009"),
  annualPropertyTaxInr: z.number().nonnegative().default(0),
  waterTariffInrPerKl: z.number().nonnegative().default(40),
  /** Provenance versions of datasets supplied to the engine. */
  dataVersions: DataVersionMapSchema.default({}),
});
export type RwhDesignInput = z.input<typeof RwhDesignInputSchema>;
export type ParsedRwhDesignInput = z.output<typeof RwhDesignInputSchema>;

export const HarvestSummarySchema = z.object({
  annualRainfallMm: z.number().nonnegative(),
  runoffCoefficient: z.number().gt(0).lte(1),
  grossRoofHarvestLitres: z.number().nonnegative(),
  firstFlushLossLitres: z.number().nonnegative(),
  netRoofHarvestLitres: z.number().nonnegative(),
  pavedOpenHarvestLitres: z.number().nonnegative(),
  totalNetHarvestLitres: z.number().nonnegative(),
  monthlyNetHarvestLitres: z.array(z.number().nonnegative()).length(12),
  peakRunoffLitresPerSec: z.number().nonnegative(),
  recommendedDownpipeDiameterMm: z.number().int().positive(),
  recommendedDownpipeCount: z.number().int().positive(),
  firstFlushDiverterLitres: z.number().nonnegative(),
});
export type HarvestSummary = z.infer<typeof HarvestSummarySchema>;

export const MonthlyBalanceStepSchema = z.object({
  year: z.union([z.literal(1), z.literal(2)]),
  monthIndex: z.number().int().min(0).max(11),
  inflowLitres: z.number().nonnegative(),
  demandLitres: z.number().nonnegative(),
  startVolumeLitres: z.number().nonnegative(),
  endVolumeLitres: z.number().nonnegative(),
  overflowLitres: z.number().nonnegative(),
  deficitLitres: z.number().nonnegative(),
});
export type MonthlyBalanceStep = z.infer<typeof MonthlyBalanceStepSchema>;

export const WaterBalanceResultSchema = z.object({
  tankCapacityLitres: z.number().positive(),
  annualDemandLitres: z.number().nonnegative(),
  annualSuppliedLitres: z.number().nonnegative(),
  annualOverflowLitres: z.number().nonnegative(),
  annualDeficitLitres: z.number().nonnegative(),
  volumetricReliabilityPct: z.number().min(0).max(100),
  timeReliabilityPct: z.number().min(0).max(100),
  year1EndVolumeLitres: z.number().nonnegative(),
  year2EndVolumeLitres: z.number().nonnegative(),
  hasAttrition: z.boolean(),
  sustainabilityStatus: z.enum([
    "sustainable_supply",
    "seasonal_deficit",
    "unsustainable_attrition",
  ]),
  steps: z.array(MonthlyBalanceStepSchema).length(24),
});
export type WaterBalanceResult = z.infer<typeof WaterBalanceResultSchema>;

export const RingWellOptionSchema = z.object({
  diameterM: z.number().positive(),
  diameterFt: z.number().positive(),
  calculatedDepthM: z.number().nonnegative(),
  designDepthM: z.number().positive(),
  enforcedMinimumDepth: z.boolean(),
  effectiveVolumeLitres: z.number().positive(),
});
export type RingWellOption = z.infer<typeof RingWellOptionSchema>;

export const SumpDimensionOptionSchema = z.object({
  lengthM: z.number().positive(),
  widthM: z.number().positive(),
  depthM: z.number().positive(),
  volumeLitres: z.number().positive(),
});
export type SumpDimensionOption = z.infer<typeof SumpDimensionOptionSchema>;

export const RechargePitSpecSchema = z.object({
  soilGroup: HydrologicSoilGroupSchema,
  infiltrationRateMmPerHr: z.number().positive(),
  mediaPorosity: z.number().gt(0).lte(1),
  stormRetentionLitres: z.number().nonnegative(),
  excavationVolumeM3: z.number().positive(),
  suggestedLengthM: z.number().positive(),
  suggestedWidthM: z.number().positive(),
  suggestedDepthM: z.number().positive(),
});
export type RechargePitSpec = z.infer<typeof RechargePitSpecSchema>;

export const StrategyAdviceSchema = z.object({
  recommendedMode: StrategyModeSchema,
  rechargePermitted: z.boolean(),
  rationale: z.string(),
  safetyWarnings: z.array(z.string()),
});
export type StrategyAdvice = z.infer<typeof StrategyAdviceSchema>;

export const BylawAssessmentSchema = z.object({
  jurisdiction: JurisdictionCodeSchema,
  ruleName: z.string(),
  isMandatory: z.boolean(),
  minimumRequiredCapacityLitres: z.number().nonnegative(),
  estimatedAnnualRebateInr: z.number().nonnegative(),
  summary: z.string(),
  sourceCitation: z.string(),
  sourceUrl: z.string().url(),
});
export type BylawAssessment = z.infer<typeof BylawAssessmentSchema>;

export const BomItemSchema = z.object({
  code: z.string(),
  item: z.string(),
  quantity: z.number().positive(),
  unit: z.string(),
  unitRateMidInr: z.number().nonnegative(),
  totalMidInr: z.number().nonnegative(),
  sourceReference: z.string(),
});
export type BomItem = z.infer<typeof BomItemSchema>;

export const EconomicsSummarySchema = z.object({
  bom: z.array(BomItemSchema),
  capexMinInr: z.number().nonnegative(),
  capexMidInr: z.number().nonnegative(),
  capexMaxInr: z.number().nonnegative(),
  annualWaterSavingsInr: z.number().nonnegative(),
  annualRebateInr: z.number().nonnegative(),
  annualMaintenanceInr: z.number().nonnegative(),
  paybackYearsMid: z.number().nonnegative().nullable(),
  annualCo2SavedKg: z.number().nonnegative(),
});
export type EconomicsSummary = z.infer<typeof EconomicsSummarySchema>;

export const RwhDesignOutputSchema = z.object({
  engineVersion: z.string(),
  dataVersions: DataVersionMapSchema,
  harvest: HarvestSummarySchema,
  strategy: StrategyAdviceSchema,
  recommendedTankLitres: z.number().positive(),
  waterBalance: WaterBalanceResultSchema,
  sumpDimensionOptions: z.array(SumpDimensionOptionSchema),
  ringWellOptions: z.array(RingWellOptionSchema),
  rechargePit: RechargePitSpecSchema.nullable(),
  bylaw: BylawAssessmentSchema,
  economics: EconomicsSummarySchema,
  explanations: z.array(CalculationExplanationSchema),
});
export type RwhDesignOutput = z.infer<typeof RwhDesignOutputSchema>;
