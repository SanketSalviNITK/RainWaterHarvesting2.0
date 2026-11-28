import type { Locale } from "./formatters.js";

export interface UiMessages {
  brandName: string;
  brandTagline: string;
  navMap: string;
  navCalculator: string;
  navTwin3d: string;
  navMarketplace: string;
  navEcosystem: string;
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
  brandName: "Megh Map",
  brandTagline: "India Top-Down Rainfall Cold Map & Explainable RWH Platform",
  navMap: "India Cold Map",
  navCalculator: "RWH Calculator",
  navTwin3d: "3D Digital Twin",
  navMarketplace: "Marketplace",
  navEcosystem: "Ecosystem",
  replayLoader: "Replay Loader",
  skipLoader: "Skip",
  monsoonFact: "Cited Monsoon Fact",
  searchPlaceholder:
    "Search any of 2,253 Indian talukas or PIN (e.g. Paud, Baramati, Bangalore, Jaipur)…",
  filterAll: "All",
  filterLive: "Live",
  filterPending: "Pending",
  dataAvailableBadge: "Data Available · Live",
  dataPendingBadge: "Data Not Yet Available · Queued",
  talukaNormalRainfall: "Taluka Normal Rainfall",
  roofHarvest100: "100 m² Roof Harvest / Yr",
  aquiferGroundwater: "Aquifer & Groundwater",
  recommendedMode: "Recommended RWH Mode",
  localBylaw: "Local Statutory Bylaw & Rebate",
  hydrologicalInsight: "Regional Hydrological Insight",
  designRoofCta: "Design Roof Here →",
  requestDataCta: "Request Regional Data",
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

const OVERRIDES: Partial<Record<Locale, Partial<UiMessages>>> = {
  hi: {
    brandName: "मेघ मैप (Megh Map)",
    brandTagline: "भारत वर्षा कोल्ड मैप एवं प्रमाणित वर्षा जल संचयन मंच",
    navMap: "भारत कोल्ड मैप",
    navCalculator: "RWH कैलकुलेटर",
    navTwin3d: "3D डिजिटल ट्विन",
    navMarketplace: "मार्केटप्लेस",
    navEcosystem: "इकोसिस्टम",
    replayLoader: "लोडर चलाएँ",
    skipLoader: "छोड़ें",
    monsoonFact: "प्रमाणित मानसून तथ्य",
    searchPlaceholder: "भारत के 2,253 तालुकाओं या पिन में खोजें (जैसे पुणे, बेंगलुरु, जयपुर)…",
    filterAll: "सभी",
    filterLive: "उपलब्ध",
    filterPending: "प्रतीक्षित",
    dataAvailableBadge: "डेटा उपलब्ध · लाइव",
    dataPendingBadge: "डेटा अभी उपलब्ध नहीं · कतार",
    talukaNormalRainfall: "तालुका सामान्य वर्षा",
    roofHarvest100: "100 वर्ग मी. छत संचयन / वर्ष",
    aquiferGroundwater: "भूजल एवं एक्वीफर स्थिति",
    recommendedMode: "अनुशंसित RWH प्रणाली",
    localBylaw: "स्थानीय नियम एवं कर छूट",
    hydrologicalInsight: "क्षेत्रीय जल-विज्ञान जानकारी",
    designRoofCta: "यहाँ छत डिज़ाइन करें →",
    requestDataCta: "डेटा का अनुरोध करें",
    backToMap: "← मानचित्र पर तालुका बदलें",
    calcTitle: "प्रमाणित वर्षा जल संचयन (RWH) डिज़ाइनर",
    howCalculatedBtn: "गणना कैसे हुई? (स्रोत देखें)",
    closeDrawer: "बंद करें",
  },
  mr: {
    brandName: "मेघ मॅप (Megh Map)",
    brandTagline: "भारत पर्जन्य कोल्ड मॅप आणि प्रमाणित रेनवॉटर हार्वेस्टिंग मंच",
    navMap: "भारत कोल्ड मॅप",
    navCalculator: "RWH कॅल्क्युलेटर",
    navTwin3d: "3D डिजिटल ट्विन",
    navMarketplace: "मार्केटप्लेस",
    navEcosystem: "इकोसिस्टम",
    replayLoader: "लोडर पुन्हा पहा",
    skipLoader: "वगळा",
    monsoonFact: "प्रमाणित मान्सून माहिती",
    searchPlaceholder: "भारतातील 2,253 तालुक्यांपैकी किंवा पिन शोधा (उदा. पौड, बारामती, पुणे)…",
    filterAll: "सर्व",
    filterLive: "उपलब्ध",
    filterPending: "प्रलंबित",
    dataAvailableBadge: "डेटा उपलब्ध · लाईव्ह",
    dataPendingBadge: "डेटा अद्याप उपलब्ध नाही · रांग",
    talukaNormalRainfall: "तालुका सरासरी पर्जन्यमान",
    roofHarvest100: "100 चौ.मी. छत संकलन / वर्ष",
    aquiferGroundwater: "भूजल पातळी व जलधारक",
    recommendedMode: "शिफारस केलेली RWH पद्धत",
    localBylaw: "स्थानिक नियम आणि कर सवलत",
    hydrologicalInsight: "प्रादेशिक जलविज्ञान माहिती",
    designRoofCta: "येथे छत डिझाइन करा →",
    requestDataCta: "डेटाची विनंती करा",
    backToMap: "← नकाशावर तालुका बदला",
    calcTitle: "प्रमाणित रेनवॉटर हार्वेस्टिंग डिझायनर",
    howCalculatedBtn: "गणना कशी केली? (संदर्भ पहा)",
    closeDrawer: "बंद करा",
  },
  kn: {
    brandName: "ಮೇಘ ಮ್ಯಾಪ್ (Megh Map)",
    brandTagline: "ಭಾರತದ ಮಳೆ ಕೋಲ್ಡ್ ಮ್ಯಾಪ್ ಮತ್ತು ಮಳೆನೀರು ಕೊಯ್ಲು ವೇದಿಕೆ",
    navMap: "ಭಾರತ ಮಳೆ ನಕ್ಷೆ",
    navCalculator: "RWH ಕ್ಯಾಲ್ಕುಲೇಟರ್",
    navTwin3d: "3D ಡಿಜಿಟಲ್ ಟ್ವಿನ್",
    navMarketplace: "ಮಾರುಕಟ್ಟೆ",
    navEcosystem: "ಪರಿಸರ ವ್ಯವಸ್ಥೆ",
    replayLoader: "ಲೋಡರ್ ಮರುಚಾಲನೆ",
    skipLoader: "ಬಿಟ್ಟುಬಿಡಿ",
    filterAll: "ಎಲ್ಲಾ",
    filterLive: "ಲಭ್ಯ",
    filterPending: "ಬಾಕಿ",
    dataAvailableBadge: "ದತ್ತಾಂಶ ಲಭ್ಯ · ಲೈವ್",
    dataPendingBadge: "ದತ್ತಾಂಶ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ",
    talukaNormalRainfall: "ತಾಲೂಕು ವಾರ್ಷಿಕ ಮಳೆ",
    roofHarvest100: "100 ಚ.ಮೀ. ಮೇಲ್ಛಾವಣಿ ಸಂಗ್ರಹ",
    designRoofCta: "ಇಲ್ಲಿ ಮೇಲ್ಛಾವಣಿ ವಿನ್ಯಾಸಗೊಳಿಸಿ →",
    howCalculatedBtn: "ಲೆಕ್ಕಾಚಾರ ಹೇಗೆ? (ಆಧಾರ ನೋಡಿ)",
  },
  ta: {
    brandName: "மேக் மேப் (Megh Map)",
    brandTagline: "இந்திய மழைப்பொழிவு வரைபடம் மற்றும் மழைநீர் சேகரிப்பு தளம்",
    navMap: "இந்திய மழை வரைபடம்",
    navCalculator: "RWH கணக்கீட்டாளர்",
    navTwin3d: "3D டிஜிட்டல் இரட்டை",
    navMarketplace: "சந்தை",
    navEcosystem: "சுற்றுச்சூழல்",
    filterAll: "அனைத்தும்",
    filterLive: "கிடைக்கும்",
    filterPending: "நிலுவை",
    dataAvailableBadge: "தரவு கிடைக்கிறது · நேரலை",
    dataPendingBadge: "தரவு இன்னும் இல்லை",
    talukaNormalRainfall: "தாலுகா சராசரி மழை",
    designRoofCta: "இங்கே கூரை வடிவமை →",
    howCalculatedBtn: "எப்படி கணக்கிடப்பட்டது?",
  },
  te: {
    brandName: "మేఘ్ మ్యాప్ (Megh Map)",
    brandTagline: "భారత వర్షపాత మ్యాప్ మరియు వర్షపు నీటి సంరక్షణ వేదిక",
    navMap: "భారత వర్ష మ్యాప్",
    navCalculator: "RWH కాలిక్యులేటర్",
    navTwin3d: "3D డిజిటల్ ట్విన్",
    navMarketplace: "మార్కెట్‌ప్లేస్",
    navEcosystem: "పర్యావరణం",
    filterAll: "అన్నీ",
    filterLive: "అందుబాటులో",
    filterPending: "పెండింగ్",
    dataAvailableBadge: "డేటా అందుబాటులో ఉంది",
    dataPendingBadge: "డేటా ఇంకా లేదు",
    designRoofCta: "ఇక్కడ రూఫ్ డిజైన్ చేయండి →",
    howCalculatedBtn: "లెక్కింపు ఎలా జరిగింది?",
  },
  ml: {
    brandName: "മേഘ് മാപ്പ് (Megh Map)",
    brandTagline: "ഇന്ത്യൻ മഴ മാപ്പും മഴവെള്ള സംഭരണ രൂപകൽപ്പന പ്ലാറ്റ്‌ഫോമും",
    navMap: "ഇന്ത്യൻ മഴ മാപ്പ്",
    navCalculator: "RWH കാൽക്കുലേറ്റർ",
    navTwin3d: "3D ഡിജിറ്റൽ ട്വിൻ",
    navMarketplace: "മാർക്കറ്റ്‌പ്ലേസ്",
    navEcosystem: "ഇക്കോസിസ്റ്റം",
    filterAll: "എല്ലാം",
    filterLive: "ലഭ്യം",
    filterPending: "ബാക്കി",
    dataAvailableBadge: "ഡാറ്റ ലഭ്യം · ലൈവ്",
    dataPendingBadge: "ഡാറ്റ ഇതുവരെ ലഭ്യമല്ല",
    designRoofCta: "ഇവിടെ മേൽക്കൂര രൂപകൽപ്പന ചെയ്യുക →",
    howCalculatedBtn: "കണക്കുകൂട്ടൽ എങ്ങനെ?",
  },
  gu: {
    brandName: "મેઘ મેપ (Megh Map)",
    brandTagline: "ભારત વરસાદ કોલ્ડ મેપ અને વરસાદી પાણી સંગ્રહ પ્લેટફોર્મ",
    navMap: "ભારત કોલ્ડ મેપ",
    navCalculator: "RWH કેલ્ક્યુલેટર",
    navTwin3d: "3D ડિજિટલ ટ્વિન",
    navMarketplace: "માર્કેટપ્લેસ",
    navEcosystem: "ઇકોસિસ્ટમ",
    filterAll: "બધા",
    filterLive: "ઉપલબ્ધ",
    filterPending: "બાકી",
    dataAvailableBadge: "ડેટા ઉપલબ્ધ · લાઇવ",
    dataPendingBadge: "ડેટા હજુ ઉપલબ્ધ નથી",
    designRoofCta: "અહીં છત ડિઝાઇન કરો →",
    howCalculatedBtn: "ગણતરી કેવી રીતે થઈ?",
  },
  bn: {
    brandName: "মেঘ ম্যাপ (Megh Map)",
    brandTagline: "ভারতের বৃষ্টিপাত কোল্ড ম্যাপ ও বৃষ্টির জল সংরক্ষণ প্ল্যাটফর্ম",
    navMap: "ভারত কোল্ড ম্যাপ",
    navCalculator: "RWH ক্যালকুলেটর",
    navTwin3d: "3D ডিজিটাল টুইন",
    navMarketplace: "মার্কেটপ্লেস",
    navEcosystem: "ইকোসিস্টেম",
    filterAll: "সব",
    filterLive: "উপলব্ধ",
    filterPending: "বাকি",
    dataAvailableBadge: "ডেটা উপলব্ধ · লাইভ",
    dataPendingBadge: "ডেটা এখনো নেই",
    designRoofCta: "এখানে ছাদ ডিজাইন করুন →",
    howCalculatedBtn: "কিভাবে হিসাব করা হলো?",
  },
  pa: {
    brandName: "ਮੇਘ ਮੈਪ (Megh Map)",
    brandTagline: "ਭਾਰਤ ਮੀਂਹ ਕੋਲਡ ਮੈਪ ਅਤੇ ਮੀਂਹ ਦੇ ਪਾਣੀ ਦੀ ਸੰਭਾਲ ਪਲੇਟਫਾਰਮ",
    navMap: "ਭਾਰਤ ਕੋਲਡ ਮੈਪ",
    navCalculator: "RWH ਕੈਲਕੁਲੇਟਰ",
    navTwin3d: "3D ਡਿਜੀਟਲ ਟਵਿਨ",
    navMarketplace: "ਮਾਰਕੀਟਪਲੇਸ",
    navEcosystem: "ਈਕੋਸਿਸਟਮ",
    filterAll: "ਸਭ",
    filterLive: "ਉਪਲਬਧ",
    filterPending: "ਬਾਕੀ",
    designRoofCta: "ਇੱਥੇ ਛੱਤ ਡਿਜ਼ਾਈਨ ਕਰੋ →",
  },
  or: {
    brandName: "ମେଘ ମ୍ୟାପ୍ (Megh Map)",
    brandTagline: "ଭାରତ ବର୍ଷା କୋଲ୍ଡ ମ୍ୟାପ୍ ଏବଂ ବର୍ଷାଜଳ ସଂରକ୍ଷଣ ପ୍ଲାଟଫର୍ମ",
    navMap: "ଭାରତ କୋଲ୍ଡ ମ୍ୟାପ୍",
    navCalculator: "RWH କାଲକୁଲେଟର",
    navTwin3d: "3D ଡିଜିଟାଲ୍ ଟ୍ୱିନ୍",
    navMarketplace: "ମାର୍କେଟପ୍ଲେସ୍",
    navEcosystem: "ଇକୋସିଷ୍ଟମ୍",
    designRoofCta: "ଏଠାରେ ଛାତ ଡିଜାଇନ୍ କରନ୍ତୁ →",
  },
  as: {
    brandName: "মেঘ মেপ (Megh Map)",
    brandTagline: "ভাৰতৰ বৰষুণৰ মানচিত্ৰ আৰু বৰষুণৰ পানী সংৰক্ষণ মঞ্চ",
    navMap: "ভাৰত কোল্ড মেপ",
    navCalculator: "RWH কেলকুলেটৰ",
    navTwin3d: "3D ডিজিটেল টুইন",
    navMarketplace: "বজাৰ",
    navEcosystem: "ইক’চিষ্টেম",
    designRoofCta: "ইয়াত ছাদ ডিজাইন কৰক →",
  },
  ur: {
    brandName: "میگھ میپ (Megh Map)",
    brandTagline: "بھارت بارش کولڈ میپ اور برسات کے پانی کے تحفظ کا پلیٹ فارم",
    navMap: "بھارت کولڈ میپ",
    navCalculator: "RWH کیلکولیٹر",
    navTwin3d: "3D ڈیجیٹل ٹوئن",
    navMarketplace: "مارکیٹ پلیس",
    navEcosystem: "ایکو سسٹم",
    filterAll: "سب",
    filterLive: "دستیاب",
    filterPending: "زیر التواء",
    dataAvailableBadge: "ڈیٹا دستیاب · لائیو",
    dataPendingBadge: "ڈیٹا ابھی دستیاب نہیں",
    designRoofCta: "یہاں چھت ڈیزائن کریں ←",
    howCalculatedBtn: "حساب کیسے لگایا گیا؟",
  },
  kok: {
    brandName: "मेघ मॅप (Megh Map)",
    navMap: "भारत पावस नकाशो",
    navCalculator: "RWH गणकयंत्र",
    navTwin3d: "3D डिजिटल ट्विन",
    navMarketplace: "बाजारपेठ",
    navEcosystem: "परिसंस्था",
    designRoofCta: "हांगा छत डिझाइन करा →",
  },
  mai: {
    brandName: "मेघ मैप (Megh Map)",
    navMap: "भारत वर्षा नक्शा",
    navCalculator: "RWH कैलकुलेटर",
    navTwin3d: "3D डिजिटल ट्विन",
    navMarketplace: "बाजार",
    navEcosystem: "इकोसिस्टम",
  },
  ne: {
    brandName: "मेघ म्याप (Megh Map)",
    navMap: "भारत वर्षा नक्सा",
    navCalculator: "RWH क्याल्कुलेटर",
    navTwin3d: "3D डिजिटल ट्विन",
    navMarketplace: "बजार",
    navEcosystem: "इकोसिस्टम",
  },
  brx: {
    brandName: "मेघ मेप (Megh Map)",
    navMap: "भारत अखा नक्सा",
    navCalculator: "RWH सानखान्थि",
    navTwin3d: "3D डिजिटल टुइन",
    navMarketplace: "हाथाइ",
    navEcosystem: "इकोसिस्टम",
  },
  doi: {
    brandName: "मेघ मैप (Megh Map)",
    navMap: "भारत बरखा नक्शा",
    navCalculator: "RWH कैलकुलेटर",
    navTwin3d: "3D डिजिटल ट्विन",
    navMarketplace: "मंडी",
    navEcosystem: "इकोसिस्टम",
  },
  sa: {
    brandName: "मेघमानचित्रम् (Megh Map)",
    brandTagline: "भारतवृष्टिमानचित्रं जलसंग्रहणमञ्चश्च",
    navMap: "भारतवृष्टिमानचित्रम्",
    navCalculator: "जलगणकयन्त्रम्",
    navTwin3d: "त्रिमितीयप्रतिकृतिः",
    navMarketplace: "विपणिः",
    navEcosystem: "परितन्त्रम्",
  },
  mni: {
    brandName: "ꯃꯦꯘ ꯃꯦꯞ (Megh Map)",
    navMap: "India ꯅꯣꯡ ꯃꯦꯞ",
    navCalculator: "RWH ꯀꯦꯜꯀꯨꯂꯦꯇꯔ",
    navTwin3d: "3D ꯗꯤꯖꯤꯇꯦꯜ ꯇ꯭ꯋꯤꯟ",
    navMarketplace: "ꯀꯩꯊꯦꯜ",
    navEcosystem: "ꯏꯀꯣꯁꯤꯁ꯭ꯇꯦꯝ",
  },
  sat: {
    brandName: "ᱢᱮᱜᱷ ᱢᱮᱯ (Megh Map)",
    navMap: "ᱵᱷᱟᱨᱚᱛ ᱫᱟᱜ ᱱᱚᱠᱥᱟ",
    navCalculator: "RWH ᱦᱤᱥᱟᱹᱵᱽ",
    navTwin3d: "3D ᱰᱤᱡᱤᱴᱟᱞ ᱴᱩᱭᱤᱱ",
    navMarketplace: "ᱦᱟᱴ",
    navEcosystem: "ᱤᱠᱚᱥᱤᱥᱴᱚᱢ",
  },
  ks: {
    brandName: "میگھ میپ (Megh Map)",
    navMap: "ہندوستان رود میپ",
    navCalculator: "RWH کیلکولیٹر",
    navTwin3d: "3D ڈیجیٹل ٹوئن",
    navMarketplace: "بازار",
    navEcosystem: "ایکو سسٹم",
  },
  sd: {
    brandName: "ميگھ ميپ (Megh Map)",
    navMap: "ڀارت برسات نقشو",
    navCalculator: "RWH ڪيلڪيوليٽر",
    navTwin3d: "3D ڊجيٽل ٽوئن",
    navMarketplace: "مارڪيٽ",
    navEcosystem: "ماحولياتي نظام",
  },
};

export function getMessages(locale: Locale): UiMessages {
  const partial = OVERRIDES[locale];
  return partial ? { ...EN, ...partial } : EN;
}
