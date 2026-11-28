export interface RainfallScaleStop {
  id: string;
  label: string;
  minMm: number;
  maxMm: number | null;
  color: string;
}

export const RAINFALL_COLD_SCALE: readonly RainfallScaleStop[] = [
  { id: "arid", label: "<550", minMm: 0, maxMm: 550, color: "#bae6fd" },
  { id: "semi-arid", label: "550–850", minMm: 550, maxMm: 850, color: "#7dd3fc" },
  { id: "moderate", label: "850–1.2k", minMm: 850, maxMm: 1200, color: "#38bdf8" },
  { id: "humid", label: "1.2–2k", minMm: 1200, maxMm: 2000, color: "#0284c7" },
  { id: "heavy", label: "2–3k", minMm: 2000, maxMm: 3000, color: "#1d4ed8" },
  { id: "extreme", label: ">3k", minMm: 3000, maxMm: null, color: "#1e1b4b" },
] as const;

export function getColdMapColor(annualRainfallMm: number): string {
  for (const stop of RAINFALL_COLD_SCALE) {
    if (stop.maxMm === null || annualRainfallMm < stop.maxMm) {
      return stop.color;
    }
  }
  return "#1e1b4b";
}

export const VARSHA_THEME_TOKENS = {
  background: "#081220",
  foreground: "#f1f5f9",
  card: "#0e1c30",
  cardElevated: "#12243d",
  border: "#1e3350",
  muted: "#13253e",
  mutedForeground: "#94a3b8",
  accent: "#162b46",
  primary: "#0ea5e9",
  primaryForeground: "#031323",
  emerald: "#34d399",
  amber: "#fbbf24",
  rose: "#fb7185",
  oceanDeep: "#040d1a",
  oceanMid: "#071629",
  oceanShallow: "#0d2744",
  landPending: "#1c324d",
  landPendingStroke: "#345275",
} as const;

export type GroundwaterBadgeTone = "emerald" | "sky" | "amber" | "rose";

export function getGroundwaterTone(category: string): GroundwaterBadgeTone {
  switch (category) {
    case "safe":
      return "emerald";
    case "semi_critical":
      return "sky";
    case "critical":
    case "over_exploited":
      return "amber";
    case "saline":
      return "rose";
    default:
      return "sky";
  }
}

export function formatGroundwaterLabel(category: string): string {
  switch (category) {
    case "safe":
      return "Safe";
    case "semi_critical":
      return "Semi-Critical";
    case "critical":
      return "Critical";
    case "over_exploited":
      return "Over-Exploited";
    case "saline":
      return "Saline";
    default:
      return "Pending";
  }
}
