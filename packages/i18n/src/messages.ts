import type { Locale } from "./formatters.js";

export interface UiMessages {
  brandName: string;
  brandTagline: string;
  navMap: string;
  navCalculator: string;
  navTwin3d: string;
  navMarketplace: string;
  replayLoader: string;
  skipLoader: string;
  monsoonFact: string;
  searchPlaceholder: string;
  filterAll: string;
  filterLive: string;
  filterPending: string;
  dataAvailableBadge: string;
  dataPendingBadge: string;
  talukaNormalRainfall: string;
  roofHarvest100: string;
  aquiferGroundwater: string;
  recommendedMode: string;
  localBylaw: string;
  hydrologicalInsight: string;
  designRoofCta: string;
  requestDataCta: string;
  backToMap: string;
  calcTitle: string;
  roofAreaLabel: string;
  pavedAreaLabel: string;
  roofMaterialLabel: string;
  occupantsLabel: string;
  demandTierLabel: string;
  tankSliderLabel: string;
  recommendedTankBadge: string;
  netAnnualHarvest: string;
  tankReliability: string;
  estimatedCapex: string;
  paybackPeriod: string;
  co2Avoided: string;
  waterBalanceTitle: string;
  structuresTitle: string;
  sumpTableTitle: string;
  ringWellTableTitle: string;
  howCalculatedBtn: string;
  closeDrawer: string;
  citationsTitle: string;
  bylawComplianceTitle: string;
  safetyWarningsTitle: string;
}

const EN: UiMessages = {
  brandName: "Varsha",
  brandTagline: "India Top-Down Rainfall Cold Map & Explainable RWH Platform",
  navMap: "India Cold Map",
  navCalculator: "RWH Calculator",
  navTwin3d: "3D Digital Twin",
  navMarketplace: "Marketplace",
  replayLoader: "Replay Loader",
  skipLoader: "Skip",
  monsoonFact: "Cited Monsoon Fact",
  searchPlaceholder: "Search any of 2,247 Indian talukas or PIN (e.g. Paud, Baramati, Bangalore, Jaipur)…",
  filterAll: "All",
  filterLive: "Live",
  filterPending: "Pending",
  dataAvailableBadge: "Data Available · Phase 1 Live",
  dataPendingBadge: "Data Not Yet Available · Phase 2+ Queue",
  talukaNormalRainfall: "Taluka Normal Rainfall",
  roofHarvest100: "100 m² Roof Harvest / Yr",
  aquiferGroundwater: "Aquifer & Groundwater",
  recommendedMode: "Recommended RWH Mode",
  localBylaw: "Local Statutory Bylaw & Rebate",
  hydrologicalInsight: "Regional Hydrological Insight",
  designRoofCta: "Design Roof Here →",
  requestDataCta: "Request Phase 2 Data",
  backToMap: "← Change Taluka on India Map",
  calcTitle: "Explainable Rainwater Harvesting Designer",
  roofAreaLabel: "Roof Plan Area",
  pavedAreaLabel: "Paved / Courtyard Area",
  roofMaterialLabel: "Roof Material (BIS IS 15797)",
  occupantsLabel: "Household Occupants",
  demandTierLabel: "Water Demand Profile (CPHEEO)",
  tankSliderLabel: "Interactive Storage Tank Capacity",
  recommendedTankBadge: "Engine Recommended",
  netAnnualHarvest: "Net Annual Harvest",
  tankReliability: "Year-2 Demand Reliability",
  estimatedCapex: "Estimated CAPEX (Mid)",
  paybackPeriod: "Simple Payback",
  co2Avoided: "CO₂ Avoided / Year",
  waterBalanceTitle: "2-Year Cyclic Monthly Tank Water Balance (Steady-State Year 2)",
  structuresTitle: "KSCST / CGWB Engineering Structures",
  sumpTableTitle: "Rectangular Sump Dimensions (L × W × H)",
  ringWellTableTitle: "Hollow Precast RCC Ring Well Options (Min 3.0 m Depth)",
  howCalculatedBtn: "How was this calculated?",
  closeDrawer: "Close",
  citationsTitle: "Transparent Formulas, Inputs & Authentic Citations",
  bylawComplianceTitle: "Statutory Bylaw & Tax Rebate Check",
  safetyWarningsTitle: "Hydrogeological Safety Guardrails",
};

const HI: UiMessages = {
  brandName: "वर्षा (Varsha)",
  brandTagline: "भारत वर्षा कोल्ड मैप एवं प्रमाणित वर्षा जल संचयन डिज़ाइनर",
  navMap: "भारत कोल्ड मैप",
  navCalculator: "RWH कैलकुलेटर",
  navTwin3d: "3D डिजिटल ट्विन",
  navMarketplace: "मार्केटप्लेस",
  replayLoader: "लोडर चलाएँ",
  skipLoader: "छोड़ें",
  monsoonFact: "प्रमाणित मानसून तथ्य",
  searchPlaceholder: "भारत के 2,247 तालुकाओं या पिन में खोजें (जैसे पुणे, बेंगलुरु, जयपुर)…",
  filterAll: "सभी",
  filterLive: "उपलब्ध",
  filterPending: "प्रतीक्षित",
  dataAvailableBadge: "डेटा उपलब्ध · चरण 1 लाइव",
  dataPendingBadge: "डेटा अभी उपलब्ध नहीं · चरण 2+ कतार",
  talukaNormalRainfall: "तालुका सामान्य वर्षा",
  roofHarvest100: "100 वर्ग मी. छत संचयन / वर्ष",
  aquiferGroundwater: "भूजल एवं एक्वीफर स्थिति",
  recommendedMode: "अनुशंसित RWH प्रणाली",
  localBylaw: "स्थानीय नियम एवं कर छूट",
  hydrologicalInsight: "क्षेत्रीय जल-विज्ञान जानकारी",
  designRoofCta: "यहाँ छत डिज़ाइन करें →",
  requestDataCta: "चरण 2 डेटा का अनुरोध करें",
  backToMap: "← मानचित्र पर तालुका बदलें",
  calcTitle: "प्रमाणित वर्षा जल संचयन (RWH) डिज़ाइनर",
  roofAreaLabel: "छत का क्षेत्रफल",
  pavedAreaLabel: "पक्का आँगन / खुला क्षेत्र",
  roofMaterialLabel: "छत की सामग्री (BIS IS 15797)",
  occupantsLabel: "परिवार के सदस्य",
  demandTierLabel: "पानी की आवश्यकता (CPHEEO)",
  tankSliderLabel: "इंटरैक्टिव टैंक क्षमता स्लाइडर",
  recommendedTankBadge: "इंजन अनुशंसित",
  netAnnualHarvest: "शुद्ध वार्षिक जल संचयन",
  tankReliability: "वर्ष-2 मांग विश्वसनीयता",
  estimatedCapex: "अनुमानित लागत (मध्यम)",
  paybackPeriod: "लागत वसूली अवधि",
  co2Avoided: "वार्षिक CO₂ बचत",
  waterBalanceTitle: "2-वर्षीय मासिक टैंक जल संतुलन (वर्ष 2)",
  structuresTitle: "KSCST / CGWB संरचना माप",
  sumpTableTitle: "आयताकार भूमिगत टैंक माप (L × W × H)",
  ringWellTableTitle: "प्रीकास्ट RCC रिंग रिचार्ज कुआँ (न्यूनतम 3.0 मी. गहराई)",
  howCalculatedBtn: "गणना कैसे हुई? (स्रोत देखें)",
  closeDrawer: "बंद करें",
  citationsTitle: "पारदर्शी सूत्र, मान और प्रामाणिक संदर्भ",
  bylawComplianceTitle: "नगर निगम नियम एवं संपत्ति कर छूट",
  safetyWarningsTitle: "भूजल सुरक्षा चेतावनियाँ",
};

const MR: UiMessages = {
  brandName: "वर्षा (Varsha)",
  brandTagline: "भारत पर्जन्य कोल्ड मॅप आणि प्रमाणित रेनवॉटर हार्वेस्टिंग डिझायनर",
  navMap: "भारत कोल्ड मॅप",
  navCalculator: "RWH कॅल्क्युलेटर",
  navTwin3d: "3D डिजिटल ट्विन",
  navMarketplace: "मार्केटप्लेस",
  replayLoader: "लोडर पुन्हा पहा",
  skipLoader: "वगळा",
  monsoonFact: "प्रमाणित मान्सून माहिती",
  searchPlaceholder: "भारतातील 2,247 तालुक्यांपैकी किंवा पिन शोधा (उदा. पौड, बारामती, पुणे, बेंगळुरू)…",
  filterAll: "सर्व",
  filterLive: "उपलब्ध",
  filterPending: "प्रलंबित",
  dataAvailableBadge: "डेटा उपलब्ध · टप्पा १ लाईव्ह",
  dataPendingBadge: "डेटा अद्याप उपलब्ध नाही · टप्पा २+ रांग",
  talukaNormalRainfall: "तालुका सरासरी पर्जन्यमान",
  roofHarvest100: "100 चौ.मी. छत संकलन / वर्ष",
  aquiferGroundwater: "भूजल पातळी व जलधारक",
  recommendedMode: "शिफारस केलेली RWH पद्धत",
  localBylaw: "स्थानिक नियम आणि कर सवलत",
  hydrologicalInsight: "प्रादेशिक जलविज्ञान माहिती",
  designRoofCta: "येथे छत डिझाइन करा →",
  requestDataCta: "टप्पा २ डेटाची विनंती करा",
  backToMap: "← नकाशावर तालुका बदला",
  calcTitle: "प्रमाणित रेनवॉटर हार्वेस्टिंग डिझायनर",
  roofAreaLabel: "छताचे क्षेत्रफळ",
  pavedAreaLabel: "पक्के अंगण / मोकळी जागा",
  roofMaterialLabel: "छताचा प्रकार (BIS IS 15797)",
  occupantsLabel: "कुटुंबातील सदस्य संख्या",
  demandTierLabel: "पाण्याची गरज (CPHEEO)",
  tankSliderLabel: "इंटरअ‍ॅक्टिव्ह टाकी क्षमता स्लायडर",
  recommendedTankBadge: "इंजिन शिफारस",
  netAnnualHarvest: "निव्वळ वार्षिक जल संकलन",
  tankReliability: "वर्ष-२ मागणी विश्वासार्हता",
  estimatedCapex: "अंदाजित खर्च (मध्यम)",
  paybackPeriod: "खर्च परतफेड कालावधी",
  co2Avoided: "वार्षिक CO₂ बचत",
  waterBalanceTitle: "२-वर्षीय मासिक टाकी जल समतोल (वर्ष २)",
  structuresTitle: "KSCST / CGWB अभियांत्रिकी संरचना",
  sumpTableTitle: "आयताकृती टाकीची मापे (L × W × H)",
  ringWellTableTitle: "प्रीकास्ट RCC रिंग पुनर्भरण विहीर (किमान ३.० मी. खोली)",
  howCalculatedBtn: "गणना कशी केली? (संदर्भ पहा)",
  closeDrawer: "बंद करा",
  citationsTitle: "पारदर्शक सूत्रे, मूल्ये आणि अधिकृत संदर्भ",
  bylawComplianceTitle: "महापालिका नियम आणि मालमत्ता कर सवलत",
  safetyWarningsTitle: "भूजल सुरक्षा सूचना",
};

const DICTIONARY: Record<Locale, UiMessages> = { en: EN, hi: HI, mr: MR };

export function getMessages(locale: Locale): UiMessages {
  return DICTIONARY[locale] ?? EN;
}
