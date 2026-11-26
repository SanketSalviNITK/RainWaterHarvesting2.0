import type {
  HydrologicSoilGroup,
  ParsedRwhDesignInput,
  RechargePitSpec,
  RingWellOption,
  StrategyAdvice,
  SumpDimensionOption,
} from "@varsha/data-contracts";
import {
  CGWB_MEDIA_POROSITY,
  FT_PER_M,
  LITRES_PER_M3,
  MIN_RECHARGE_WELL_DEPTH_M,
  MIN_SAFE_VADOSE_DEPTH_M,
  SOIL_INFILTRATION_MM_PER_HR,
} from "./constants.js";

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Exact BWSSB Section 72A & KSCST (Dr. A.R. Shivakumar) minimum capacity formula:
 * X (litres) = roofAreaM2 * 20 + pavedOpenAreaM2 * 10
 */
export function calculateBwssbCapacityLitres(roofAreaM2: number, pavedOpenAreaM2: number): number {
  return Math.round(roofAreaM2 * 20 + pavedOpenAreaM2 * 10);
}

/**
 * Computes cylindrical hollow RCC precast ring recharge well depth options
 * matching KSCST `RWH_Tank_and_Well_Sizes.pdf` (Dr. A.R. Shivakumar, PI RWH).
 * Standard diameters: 0.9 m (3 ft), 1.0 m, 1.2 m (4 ft), 1.5 m (5 ft).
 * Enforces mandatory minimum depth of 3.0 m (10 ft).
 */
export function calculateRingWellOptions(requiredLitres: number): RingWellOption[] {
  const diametersM = [0.9, 1.0, 1.2, 1.5] as const;
  const volumeM3 = Math.max(0.5, requiredLitres / LITRES_PER_M3);

  return diametersM.map((diameterM) => {
    const areaM2 = Math.PI * (diameterM / 2) ** 2;
    const rawDepthM = volumeM3 / areaM2;
    const enforcedMinimumDepth = rawDepthM < MIN_RECHARGE_WELL_DEPTH_M;
    const designDepthM = enforcedMinimumDepth ? MIN_RECHARGE_WELL_DEPTH_M : rawDepthM;
    const effectiveVolumeLitres = Math.round(areaM2 * designDepthM * LITRES_PER_M3);

    return {
      diameterM,
      diameterFt: round1(diameterM * FT_PER_M),
      calculatedDepthM: round1(rawDepthM),
      designDepthM: round1(designDepthM),
      enforcedMinimumDepth,
      effectiveVolumeLitres,
    };
  });
}

/**
 * Computes practical rectangular sump/tank L x W x D options at standard depths
 * (1.2 m / 4 ft, 1.5 m / 5 ft, 1.8 m / 6 ft), matching KSCST Tank Size tables.
 */
export function calculateSumpDimensionOptions(targetLitres: number): SumpDimensionOption[] {
  const depthsM = [1.2, 1.5, 1.8] as const;
  const targetM3 = targetLitres / LITRES_PER_M3;

  return depthsM.map((depthM) => {
    const footprintM2 = targetM3 / depthM;
    // Practical 3:2 aspect ratio rounded up to nearest 0.1 m
    const widthM = Math.max(1.0, Math.ceil(Math.sqrt(footprintM2 / 1.5) * 10) / 10);
    const lengthM = Math.max(1.0, Math.ceil((footprintM2 / widthM) * 10) / 10);
    const volumeLitres = Math.round(lengthM * widthM * depthM * LITRES_PER_M3);

    return {
      lengthM: round2(lengthM),
      widthM: round2(widthM),
      depthM,
      volumeLitres,
    };
  });
}

/**
 * Sizes a CGWB graded media-filled recharge pit accounting for media porosity (n = 0.35)
 * and soil infiltration during a 15-minute peak cloudburst storm.
 */
export function calculateRechargePitSpec(params: {
  roofAreaM2: number;
  runoffCoefficient: number;
  designIntensityMmPerHr: number;
  soilGroup: HydrologicSoilGroup;
  stormDurationHr?: number;
}): RechargePitSpec {
  const {
    roofAreaM2,
    runoffCoefficient,
    designIntensityMmPerHr,
    soilGroup,
    stormDurationHr = 0.25, // 15-minute intense burst per CGWB urban practice
  } = params;

  const infiltrationRateMmPerHr = SOIL_INFILTRATION_MM_PER_HR[soilGroup];
  const stormRetentionLitres =
    roofAreaM2 * runoffCoefficient * designIntensityMmPerHr * stormDurationHr;

  // Initial pit footprint estimate for infiltration credit during storm
  const rawExcavationM3 = Math.max(
    2.0,
    stormRetentionLitres / LITRES_PER_M3 / CGWB_MEDIA_POROSITY,
  );

  // CGWB standard pit depth 2.0–3.0 m
  const suggestedDepthM = rawExcavationM3 > 6 ? 3.0 : 2.0;
  const planAreaM2 = Math.max(1.0, rawExcavationM3 / suggestedDepthM);
  const infiltratedDuringStormM3 =
    (planAreaM2 * infiltrationRateMmPerHr * stormDurationHr) / 1000;
  const netExcavationM3 = Math.max(
    2.0,
    (stormRetentionLitres / LITRES_PER_M3 - infiltratedDuringStormM3) / CGWB_MEDIA_POROSITY,
  );

  const adjustedPlanArea = Math.max(1.0, netExcavationM3 / suggestedDepthM);
  const sideM = Math.max(1.0, Math.ceil(Math.sqrt(adjustedPlanArea) * 10) / 10);

  return {
    soilGroup,
    infiltrationRateMmPerHr,
    mediaPorosity: CGWB_MEDIA_POROSITY,
    stormRetentionLitres: round2(stormRetentionLitres),
    excavationVolumeM3: round2(netExcavationM3),
    suggestedLengthM: round2(sideM),
    suggestedWidthM: round2(sideM),
    suggestedDepthM,
  };
}

/**
 * Determines groundwater-stress-aware RWH strategy ("store" vs "recharge" vs "both")
 * enforcing BWSSB Section 72A and CGWB hydrogeological safety guardrails.
 */
export function evaluateStrategy(input: ParsedRwhDesignInput): StrategyAdvice {
  const safetyWarnings: string[] = [
    "Never route filtered rooftop rainwater directly into a live borewell; route into an open recharge well beside the borewell (BWSSB / KSCST guideline).",
  ];

  let rechargePermitted = true;

  if (input.postMonsoonWaterDepthM < MIN_SAFE_VADOSE_DEPTH_M) {
    rechargePermitted = false;
    safetyWarnings.push(
      `Post-monsoon groundwater depth (${input.postMonsoonWaterDepthM} m) is shallower than ${MIN_SAFE_VADOSE_DEPTH_M} m: ground recharge is NOT advised due to waterlogging/dampness risk (BWSSB / CGWB).`,
    );
  }

  if (input.shallowHardRock) {
    rechargePermitted = false;
    safetyWarnings.push(
      "Shallow hard rock strata present: construct a shallow storage sump or surface tank instead of a recharge pit (BWSSB guideline).",
    );
  }

  if (input.waterloggingProne) {
    rechargePermitted = false;
    safetyWarnings.push(
      "Site is in a seasonal waterlogging/floodplain zone: prioritize above-ground storage over unlined ground recharge.",
    );
  }

  if (input.groundwaterContaminated || input.groundwaterCategory === "saline") {
    rechargePermitted = false;
    safetyWarnings.push(
      "Local groundwater has salinity/quality advisories: obtain hydrogeologist clearance before direct aquifer recharge.",
    );
  }

  if (!rechargePermitted) {
    return {
      recommendedMode: "store",
      rechargePermitted: false,
      rationale:
        "Direct storage (surface tank or shallow sump) is recommended because local hydrogeological safety constraints disallow unlined groundwater recharge.",
      safetyWarnings,
    };
  }

  if (
    input.groundwaterCategory === "over_exploited" ||
    input.groundwaterCategory === "critical"
  ) {
    return {
      recommendedMode: "both",
      rechargePermitted: true,
      rationale: `Block is classified as '${input.groundwaterCategory}' by CGWB with safe vadose depth (${input.postMonsoonWaterDepthM} m): combine daily-use storage with a dedicated recharge well/pit for monsoon overflow.`,
      safetyWarnings,
    };
  }

  if (input.groundwaterCategory === "semi_critical") {
    return {
      recommendedMode: "both",
      rechargePermitted: true,
      rationale:
        "Block is 'semi_critical': store rainwater for direct non-potable savings and route overflow to a recharge well/pit.",
      safetyWarnings,
    };
  }

  return {
    recommendedMode: "store",
    rechargePermitted: true,
    rationale:
      "Groundwater block is 'safe': prioritize storage for direct municipal water-bill savings, with optional overflow recharge.",
    safetyWarnings,
  };
}
