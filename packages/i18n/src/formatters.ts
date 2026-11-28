export type Locale = "en" | "hi" | "mr";

export const LOCALES: readonly { code: Locale; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी" },
] as const;

export const MONTH_LABELS: Record<Locale, readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  hi: ["जन", "फर", "मार्च", "अप्रैल", "मई", "जून", "जुल", "अग", "सित", "अक्टू", "नव", "दिस"],
  mr: ["जाने", "फेब्रु", "मार्च", "एप्रि", "मे", "जून", "जुलै", "ऑग", "सप्टें", "ऑक्टो", "नोव्हें", "डिसें"],
};

export function formatIndianNumber(value: number, maxFractionDigits = 0): string {
  if (!Number.isFinite(value)) return "0";
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function formatInr(amountInr: number): string {
  if (!Number.isFinite(amountInr)) return "₹0";
  const rounded = Math.round(amountInr);
  if (Math.abs(rounded) >= 10_000_000) {
    return `₹${(rounded / 10_000_000).toFixed(2)} Cr`;
  }
  return `₹${formatIndianNumber(rounded)}`;
}

export function formatLitres(litres: number): string {
  if (!Number.isFinite(litres)) return "0 L";
  const rounded = Math.round(litres);
  if (rounded >= 100_000) {
    return `${(rounded / 100_000).toFixed(2)} Lakh L`;
  }
  return `${formatIndianNumber(rounded)} L`;
}

export const SQFT_PER_M2 = 10.7639104;

export function m2ToSqFt(m2: number): number {
  return Math.round(m2 * SQFT_PER_M2);
}

export function sqFtToM2(sqFt: number): number {
  return Math.round((sqFt / SQFT_PER_M2) * 10) / 10;
}
