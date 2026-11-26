import { z } from "zod";

export const RoofMaterialSchema = z.enum([
  "flat_rcc",
  "metal_sheet",
  "sloped_tile",
  "asbestos_other",
  "paved_open",
]);
export type RoofMaterial = z.infer<typeof RoofMaterialSchema>;

export const GroundwaterCategorySchema = z.enum([
  "safe",
  "semi_critical",
  "critical",
  "over_exploited",
  "saline",
]);
export type GroundwaterCategory = z.infer<typeof GroundwaterCategorySchema>;

export const HydrologicSoilGroupSchema = z.enum(["A", "B", "C", "D"]);
export type HydrologicSoilGroup = z.infer<typeof HydrologicSoilGroupSchema>;

export const StrategyModeSchema = z.enum(["store", "recharge", "both"]);
export type StrategyMode = z.infer<typeof StrategyModeSchema>;

export const BuildingStatusSchema = z.enum(["existing_pre_2009", "new_or_post_2009"]);
export type BuildingStatus = z.infer<typeof BuildingStatusSchema>;

export const DemandTierSchema = z.enum(["urban_full", "non_potable_reuse", "rural_jjm", "custom"]);
export type DemandTier = z.infer<typeof DemandTierSchema>;

export const JurisdictionCodeSchema = z.enum([
  "KA_BENGALURU_BWSSB",
  "MH_PUNE_PMC",
  "MH_UDCPR_GENERAL",
  "INDIA_MBBL_GENERAL",
]);
export type JurisdictionCode = z.infer<typeof JurisdictionCodeSchema>;

export const DataVersionMapSchema = z.record(z.string(), z.string());
export type DataVersionMap = z.infer<typeof DataVersionMapSchema>;

export const CalculationExplanationSchema = z.object({
  id: z.string(),
  title: z.string(),
  formula: z.string(),
  inputs: z.record(z.string(), z.union([z.number(), z.string(), z.boolean()])),
  result: z.union([z.number(), z.string()]),
  unit: z.string(),
  citationId: z.string(),
  citationText: z.string(),
  datasetVersion: z.string().optional(),
});
export type CalculationExplanation = z.infer<typeof CalculationExplanationSchema>;
