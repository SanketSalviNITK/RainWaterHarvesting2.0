export interface DailySimulationStep {
  /** 1..365 */
  dayOfYear: number;
  /** 0..11 */
  monthIndex: number;
  /** 1..31 */
  dayOfMonth: number;
  label: string;
  rainfallMm: number;
  inflowLitres: number;
  firstFlushDivertedLitres: number;
  demandLitres: number;
  tankVolumeLitres: number;
  tankFillPct: number;
  overflowToRechargeLitres: number;
  cumulativeHarvestLitres: number;
  cumulativeRechargedLitres: number;
  cumulativeDemandMetLitres: number;
}

export interface TimeMachineInput {
  monthlyRainfallMm: readonly number[];
  roofAreaM2: number;
  runoffCoefficient: number;
  firstFlushMm: number;
  tankCapacityLitres: number;
  dailyDemandLitres: number;
  rechargePermitted: boolean;
}

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Deterministic monsoon rain-event disaggregator: converts 12 monthly rainfall totals (mm)
 * into a realistic 365-day daily rainfall sequence preserving exact monthly sums.
 */
export function disaggregateMonthlyToDaily(monthlyRainfallMm: readonly number[]): number[] {
  const daily: number[] = [];

  for (let m = 0; m < 12; m++) {
    const totalMm = Math.max(0, monthlyRainfallMm[m] ?? 0);
    const days = DAYS_IN_MONTH[m] ?? 30;
    const monthArr = new Array<number>(days).fill(0);

    if (totalMm > 0) {
      // Estimate realistic rainy-day count for Indian monsoon regimes (1 to ~22 days/month)
      const wetDays = Math.min(days, Math.max(1, Math.round(Math.pow(totalMm, 0.56) * 0.72)));
      const weights: number[] = [];
      let wSum = 0;

      // Deterministic pseudo-random spell clustering seeded by month index
      for (let d = 0; d < days; d++) {
        const phase = Math.sin((d + 1) * 1.45 + m * 2.1) * 0.5 + 0.5;
        const burst = Math.cos((d + 3) * 0.62 - m * 1.3) * 0.5 + 0.5;
        const score = phase * 0.65 + burst * 0.35;
        weights.push(score);
      }

      // Pick the top `wetDays` days by deterministic spell score
      const ranked = weights
        .map((score, idx) => ({ score, idx }))
        .sort((a, b) => b.score - a.score)
        .slice(0, wetDays);

      for (const item of ranked) {
        wSum += item.score + 0.25;
      }

      let assigned = 0;
      for (let k = 0; k < ranked.length; k++) {
        const item = ranked[k];
        if (!item) continue;
        if (k === ranked.length - 1) {
          monthArr[item.idx] = Math.round(Math.max(0, totalMm - assigned) * 10) / 10;
        } else {
          const val = Math.round(((item.score + 0.25) / wSum) * totalMm * 10) / 10;
          monthArr[item.idx] = val;
          assigned += val;
        }
      }
    }

    daily.push(...monthArr);
  }

  return daily;
}

/**
 * Runs a 2-year cyclic warm-up and returns steady-state Year-2 365-day simulation steps
 * for the interactive 3D Digital Twin Time-Machine.
 */
export function runDailyTimeMachine(input: TimeMachineInput): DailySimulationStep[] {
  const dailyRain = disaggregateMonthlyToDaily(input.monthlyRainfallMm);
  const cap = Math.max(1000, input.tankCapacityLitres);

  // Warm-up Year 1 to reach realistic Jan 1 carryover storage
  let tankVol = cap * 0.2;
  for (let i = 0; i < dailyRain.length; i++) {
    const mm = dailyRain[i] ?? 0;
    const gross = input.roofAreaM2 * mm * input.runoffCoefficient;
    const ff = mm >= 2.5 ? Math.min(gross, input.roofAreaM2 * input.firstFlushMm) : 0;
    const inflow = Math.max(0, gross - ff);
    tankVol = Math.max(0, Math.min(cap, tankVol + inflow - input.dailyDemandLitres));
  }

  // Record steady-state Year 2
  const steps: DailySimulationStep[] = [];
  let cumHarvest = 0;
  let cumRecharge = 0;
  let cumMet = 0;
  let dayCounter = 0;

  for (let m = 0; m < 12; m++) {
    const days = DAYS_IN_MONTH[m] ?? 30;
    const monthName = MONTH_SHORT[m] ?? "Jan";
    for (let dom = 1; dom <= days; dom++) {
      const mm = dailyRain[dayCounter] ?? 0;
      dayCounter++;

      const gross = input.roofAreaM2 * mm * input.runoffCoefficient;
      const ff = mm >= 2.5 ? Math.min(gross, input.roofAreaM2 * input.firstFlushMm) : 0;
      const inflow = Math.max(0, gross - ff);

      const available = tankVol + inflow;
      const supplied = Math.min(available, input.dailyDemandLitres);
      const afterDemand = available - supplied;
      const overflow = Math.max(0, afterDemand - cap);
      tankVol = Math.min(cap, afterDemand);

      cumHarvest += inflow;
      cumMet += supplied;
      if (input.rechargePermitted) {
        cumRecharge += overflow;
      }

      steps.push({
        dayOfYear: dayCounter,
        monthIndex: m,
        dayOfMonth: dom,
        label: `${monthName} ${dom}`,
        rainfallMm: mm,
        inflowLitres: Math.round(inflow),
        firstFlushDivertedLitres: Math.round(ff),
        demandLitres: Math.round(input.dailyDemandLitres),
        tankVolumeLitres: Math.round(tankVol),
        tankFillPct: Math.round((tankVol / cap) * 100),
        overflowToRechargeLitres: input.rechargePermitted ? Math.round(overflow) : 0,
        cumulativeHarvestLitres: Math.round(cumHarvest),
        cumulativeRechargedLitres: Math.round(cumRecharge),
        cumulativeDemandMetLitres: Math.round(cumMet),
      });
    }
  }

  return steps;
}
