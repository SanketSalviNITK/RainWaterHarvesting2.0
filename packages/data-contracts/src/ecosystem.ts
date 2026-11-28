import { z } from "zod";

/**
 * DPDP Act 2023 k-anonymity floor: public impact aggregates never disclose
 * wards/blocks with fewer than 5 installations to prevent household re-identification.
 */
export const K_ANONYMITY_MIN_INSTALLATIONS = 5;

export const SensorReadingPayloadSchema = z.object({
  deviceUid: z.string().min(4).max(64),
  sensorModel: z.enum(["esp32_ultrasonic_v1", "esp32_pressure_v1"]).default("esp32_ultrasonic_v1"),
  recordedAt: z.string(),
  /** Measured air-gap distance from ultrasonic transducer to water surface (cm). */
  distanceCm: z.number().nonnegative().max(600),
  /** Clear internal height of the storage sump (cm). */
  tankHeightCm: z.number().positive().max(600),
  /** Sensor mounting clearance above max water line (cm). */
  sensorOffsetCm: z.number().nonnegative().max(60).default(15),
  tankCapacityLitres: z.number().positive().max(1_000_000),
  batteryMv: z.number().int().min(2500).max(5500).default(3920),
  rssiDbm: z.number().int().min(-120).max(0).default(-68),
});
export type SensorReadingPayload = z.input<typeof SensorReadingPayloadSchema>;
export type ParsedSensorReadingPayload = z.output<typeof SensorReadingPayloadSchema>;

export interface ComputedTankTelemetry {
  waterDepthCm: number;
  fillPct: number;
  volumeLitres: number;
  alertStatus: "ok" | "low_storage" | "near_full_overflow" | "battery_low";
  alertMessage: string;
}

/**
 * Converts a JSN-SR04T ultrasonic air-gap distance (cm) into tank fill % and litres.
 */
export function computeUltrasonicTankTelemetry(
  raw: SensorReadingPayload,
): ComputedTankTelemetry {
  const input = SensorReadingPayloadSchema.parse(raw);
  const effectiveGapCm = Math.max(0, input.distanceCm - input.sensorOffsetCm);
  const waterDepthCm = Math.max(0, Math.min(input.tankHeightCm, input.tankHeightCm - effectiveGapCm));
  const fillPct = Math.round((waterDepthCm / input.tankHeightCm) * 1000) / 10;
  const volumeLitres = Math.round((waterDepthCm / input.tankHeightCm) * input.tankCapacityLitres);

  if (input.batteryMv < 3400) {
    return {
      waterDepthCm: Math.round(waterDepthCm * 10) / 10,
      fillPct,
      volumeLitres,
      alertStatus: "battery_low",
      alertMessage: `Sensor battery low (${input.batteryMv} mV) — recharge solar LiFePO4 pack.`,
    };
  }
  if (fillPct >= 95) {
    return {
      waterDepthCm: Math.round(waterDepthCm * 10) / 10,
      fillPct,
      volumeLitres,
      alertStatus: "near_full_overflow",
      alertMessage: "Sump near full (≥95%) — overflow actively routing into recharge ring well.",
    };
  }
  if (fillPct <= 15) {
    return {
      waterDepthCm: Math.round(waterDepthCm * 10) / 10,
      fillPct,
      volumeLitres,
      alertStatus: "low_storage",
      alertMessage: "Low harvested storage (≤15%) — switch non-potable supply fallback.",
    };
  }
  return {
    waterDepthCm: Math.round(waterDepthCm * 10) / 10,
    fillPct,
    volumeLitres,
    alertStatus: "ok",
    alertMessage: "Nominal level — rainwater sump operating cleanly.",
  };
}

export const ImpactAggregateSchema = z.object({
  geoLevel: z.enum(["ward", "city", "block", "district", "state"]),
  geoCode: z.string().min(2),
  label: z.string().min(2),
  stateName: z.string().min(2),
  periodMonth: z.string(),
  installationCount: z.number().int().nonnegative(),
  compliantPct: z.number().min(0).max(100),
  estLitresSaved: z.number().nonnegative(),
  estCo2KgSaved: z.number().nonnegative(),
  groundwaterStage: z.enum(["safe", "semi_critical", "critical", "over_exploited"]),
});
export type ImpactAggregate = z.infer<typeof ImpactAggregateSchema>;

/**
 * Enforces DPDP Act 2023 k-anonymity floor before exposing aggregates on public endpoints.
 */
export function filterPublicKAnonymousAggregates(
  rows: readonly ImpactAggregate[],
): ImpactAggregate[] {
  return rows.filter((r) => r.installationCount >= K_ANONYMITY_MIN_INSTALLATIONS);
}

export const CsrFundingProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(3),
  blockName: z.string().min(2),
  districtName: z.string().min(2),
  stateName: z.string().min(2),
  cgwbCategory: z.enum(["critical", "over_exploited"]),
  beneficiaryType: z.enum(["govt_school", "gram_panchayat", "primary_health_centre", "anganwadi"]),
  roofAreaM2: z.number().positive(),
  estAnnualLitresHarvested: z.number().positive(),
  budgetInr: z.number().positive(),
  fundedInr: z.number().nonnegative(),
  studentsOrResidentsServed: z.number().int().positive(),
  citation: z.string().min(3),
});
export type CsrFundingProject = z.infer<typeof CsrFundingProjectSchema>;

export const SchoolChallengeEntrySchema = z.object({
  id: z.string().min(1),
  schoolName: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  studentsParticipated: z.number().int().positive(),
  annualHarvestLitres: z.number().positive(),
  rechargeWellsBuilt: z.number().int().nonnegative(),
  verifiedSensorsCount: z.number().int().nonnegative(),
});
export type SchoolChallengeEntry = z.infer<typeof SchoolChallengeEntrySchema>;
