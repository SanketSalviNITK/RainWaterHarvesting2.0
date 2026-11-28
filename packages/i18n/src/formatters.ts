/**
 * English + all 22 Eighth-Schedule Constitutional Languages of India (23 locales total).
 */
export type Locale =
  | "en"
  | "hi"
  | "mr"
  | "kn"
  | "ta"
  | "te"
  | "ml"
  | "gu"
  | "bn"
  | "pa"
  | "or"
  | "as"
  | "ur"
  | "ks"
  | "kok"
  | "mai"
  | "mni"
  | "ne"
  | "brx"
  | "doi"
  | "sa"
  | "sat"
  | "sd";

export interface LocaleMeta {
  code: Locale;
  label: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
}

export const LOCALES: readonly LocaleMeta[] = [
  { code: "en", label: "English", nativeLabel: "English", dir: "ltr" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी", dir: "ltr" },
  { code: "mr", label: "Marathi", nativeLabel: "मराठी", dir: "ltr" },
  { code: "kn", label: "Kannada", nativeLabel: "ಕನ್ನಡ", dir: "ltr" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்", dir: "ltr" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు", dir: "ltr" },
  { code: "ml", label: "Malayalam", nativeLabel: "മലയാളം", dir: "ltr" },
  { code: "gu", label: "Gujarati", nativeLabel: "ગુજરાતી", dir: "ltr" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা", dir: "ltr" },
  { code: "pa", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "or", label: "Odia", nativeLabel: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "as", label: "Assamese", nativeLabel: "অসমীয়া", dir: "ltr" },
  { code: "ur", label: "Urdu", nativeLabel: "اردو", dir: "rtl" },
  { code: "kok", label: "Konkani", nativeLabel: "कोंकणी", dir: "ltr" },
  { code: "mai", label: "Maithili", nativeLabel: "मैथिली", dir: "ltr" },
  { code: "ne", label: "Nepali", nativeLabel: "नेपाली", dir: "ltr" },
  { code: "brx", label: "Bodo", nativeLabel: "बड़ो", dir: "ltr" },
  { code: "doi", label: "Dogri", nativeLabel: "डोगरी", dir: "ltr" },
  { code: "sa", label: "Sanskrit", nativeLabel: "संस्कृतम्", dir: "ltr" },
  { code: "mni", label: "Manipuri", nativeLabel: "ꯃꯩꯇꯩꯂꯣꯟ", dir: "ltr" },
  { code: "sat", label: "Santali", nativeLabel: "ᱥᱟᱱᱛᱟᱲᱤ", dir: "ltr" },
  { code: "ks", label: "Kashmiri", nativeLabel: "कॉशुर / کٲشُر", dir: "rtl" },
  { code: "sd", label: "Sindhi", nativeLabel: "सिन्धी / سنڌي", dir: "rtl" },
] as const;

export function getLocaleMeta(locale: Locale): LocaleMeta {
  return LOCALES.find((l) => l.code === locale) ?? LOCALES[0]!;
}

const DEFAULT_MONTHS = [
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

const LOCALIZED_MONTHS: Partial<Record<Locale, readonly string[]>> = {
  en: DEFAULT_MONTHS,
  hi: ["जन", "फर", "मार्च", "अप्रैल", "मई", "जून", "जुल", "अग", "सित", "अक्टू", "नव", "दिस"],
  mr: ["जाने", "फेब्रु", "मार्च", "एप्रि", "मे", "जून", "जुलै", "ऑग", "सप्टें", "ऑक्टो", "नोव्हें", "डिसें"],
  kn: ["ಜನ", "ಫೆಬ್ರ", "ಮಾರ್ಚ್", "ಏಪ್ರಿ", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗ", "ಸೆಪ್ಟೆಂ", "ಅಕ್ಟೋ", "ನವೆಂ", "ಡಿಸೆಂ"],
  ta: ["ஜன", "பிப்", "மார்", "ஏப்", "மே", "ஜூன்", "ஜூலை", "ஆக", "செப்", "அக்", "நவ", "டிச"],
  te: ["జన", "ఫిబ్ర", "మార్చి", "ఏప్రి", "మే", "జూన్", "జులై", "ఆగ", "సెప్టెం", "అక్టో", "నవం", "డిసెం"],
  ml: ["ജനു", "ഫെബ്രു", "മാർ", "ഏപ്രി", "മേയ്", "ജൂൺ", "ജൂലൈ", "ഓഗ", "സെപ്റ്റം", "ഒക്ടോ", "നവം", "ഡിസം"],
  gu: ["જાન્યુ", "ફેબ્રુ", "માર્ચ", "એપ્રિ", "મે", "જૂન", "જુલા", "ઓગ", "સપ્ટે", "ઓક્ટો", "નવે", "ડિસે"],
  bn: ["জানু", "ফেব্রু", "মার্চ", "এপ্রি", "মে", "জুন", "জুলাই", "আগ", "সেপ্টে", "অক্টো", "নভে", "ডিসে"],
  pa: ["ਜਨ", "ਫ਼ਰ", "ਮਾਰ", "ਅਪ੍ਰੈ", "ਮਈ", "ਜੂਨ", "ਜੁਲਾ", "ਅਗ", "ਸਤੰ", "ਅਕਤੂ", "ਨਵੰ", "ਦਸੰ"],
  or: ["ଜାନୁ", "ଫେବୃ", "ମାର୍ଚ୍ଚ", "ଏପ୍ରି", "ମେ", "ଜୁନ୍", "ଜୁଲାଇ", "ଅଗ", "ସେପ୍ଟେ", "ଅକ୍ଟୋ", "ନଭେ", "ଡିସେ"],
  as: ["জানু", "ফেব্ৰু", "মাৰ্চ", "এপ্ৰি", "মে", "জুন", "জুলাই", "আগ", "ছেপ্টে", "অক্টো", "নৱে", "ডিচে"],
  ur: ["جنوری", "فروری", "مارچ", "اپریل", "مئی", "جون", "جولائی", "اگست", "ستمبر", "اکتوبر", "نومبر", "دسمبر"],
};

export const MONTH_LABELS: Record<Locale, readonly string[]> = Object.fromEntries(
  LOCALES.map((l) => [l.code, LOCALIZED_MONTHS[l.code] ?? DEFAULT_MONTHS]),
) as Record<Locale, readonly string[]>;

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
