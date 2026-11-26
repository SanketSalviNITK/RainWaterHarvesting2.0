import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateBwssbCapacityLitres,
  calculateHarvest,
  calculateRechargePitSpec,
  calculateRingWellOptions,
  calculateSumpDimensionOptions,
  designRwhSystem,
  simulateTwoYearMonthlyBalance,
} from "../dist/index.js";

test("Benchmark A: KSCST Dr. A.R. Shivakumar RWH_Tank_and_Well_Sizes.pdf exact metric table", () => {
  // Page 5: Plot 400 m², Roof 300 m², Open 100 m² -> Tank/Well = 7000 L
  const cap = calculateBwssbCapacityLitres(300, 100);
  assert.equal(cap, 7000);

  const wells = calculateRingWellOptions(cap);
  const w10 = wells.find((w) => w.diameterM === 1.0);
  const w12 = wells.find((w) => w.diameterM === 1.2);
  const w15 = wells.find((w) => w.diameterM === 1.5);

  assert.equal(w10?.designDepthM, 8.9);
  assert.equal(w12?.designDepthM, 6.2);
  assert.equal(w15?.designDepthM, 4.0); // exact 7.0 / (pi * 0.75^2) = 3.96 m -> 4.0 m
  assert.equal(w15?.enforcedMinimumDepth, false);

  // Page 5 red-shaded minimum depth enforcement: 5000 L at 1.5 m dia -> calc 2.8 m -> enforced 3.0 m
  const smallWells = calculateRingWellOptions(5000);
  const small15 = smallWells.find((w) => w.diameterM === 1.5);
  assert.equal(small15?.calculatedDepthM, 2.8);
  assert.equal(small15?.designDepthM, 3.0);
  assert.equal(small15?.enforcedMinimumDepth, true);
});

test("Benchmark B: Drive rainwatercalcs.xlsx SI 2-year cyclic water balance exact match", () => {
  // Exact inputs from Collection Calcs (SI) sheet:
  // 200 m², C = 0.9, Tank = 25,500 L, monthly demand = 5,500 L/month
  const monthlyRainMm = [18.4, 11.7, 2.8, 2.4, 1.1, 19.7, 162.8, 209.2, 141.6, 50.0, 21.3, 26.3];
  const monthlyInflow = monthlyRainMm.map((r) => 200 * r * 0.9);
  const monthlyDemand = Array(12).fill(5500);

  const annualCollection = monthlyInflow.reduce((a, b) => a + b, 0);
  assert.equal(Math.round(annualCollection), 120114);

  const sim = simulateTwoYearMonthlyBalance({
    monthlyInflowLitres: monthlyInflow,
    monthlyDemandLitres: monthlyDemand,
    tankCapacityLitres: 25500,
    startFull: true,
  });

  // Exact Year 1 Dec & Year 2 Dec volumes from spreadsheet N11 & N12 = 23,068 L
  assert.equal(Math.round(sim.year1EndVolumeLitres), 23068);
  assert.equal(Math.round(sim.year2EndVolumeLitres), 23068);

  // Exact Year 2 June minimum from spreadsheet H12 = 166 L
  const year2Jun = sim.steps.find((s) => s.year === 2 && s.monthIndex === 5);
  assert.equal(Math.round(year2Jun?.endVolumeLitres ?? -1), 166);

  assert.equal(sim.hasAttrition, false);
  assert.equal(sim.volumetricReliabilityPct, 100);
  assert.equal(sim.sustainabilityStatus, "sustainable_supply");
});

test("Benchmark C: Pune RWA 350 m² flat RCC roof — IS 15797 harvest + UDCPR + PMC 5% rebate", () => {
  const result = designRwhSystem({
    roofAreaM2: 350,
    plotAreaM2: 500,
    roofMaterial: "flat_rcc",
    monthlyRainfallMm: [1, 1, 2, 10, 25, 140, 210, 175, 130, 50, 14, 2], // 760 mm total
    monthlyRainyDays: [0, 0, 0, 1, 2, 11, 15, 13, 9, 3, 1, 0], // 55 rainy days
    firstFlushMm: 1.0,
    occupants: 20,
    demandTier: "non_potable_reuse",
    groundwaterCategory: "semi_critical",
    postMonsoonWaterDepthM: 8.5,
    soilGroup: "B",
    jurisdiction: "MH_PUNE_PMC",
    annualPropertyTaxInr: 120000,
    dataVersions: { rainfall: "chirps-v3.0-2025", bylaws: "mh-udcpr-2020" },
  });

  assert.equal(result.harvest.grossRoofHarvestLitres, 226100);
  assert.equal(result.harvest.firstFlushLossLitres, 19250);
  assert.equal(result.harvest.netRoofHarvestLitres, 206850);
  assert.equal(result.bylaw.isMandatory, true);
  assert.equal(result.bylaw.estimatedAnnualRebateInr, 6000);
  assert.equal(result.strategy.recommendedMode, "both");
  assert.equal(result.strategy.rechargePermitted, true);
  assert.ok(result.explanations.length >= 5);
  assert.equal(result.dataVersions.rainfall, "chirps-v3.0-2025");
});

test("Benchmark D: BWSSB high water-table safety override forces store-only mode", () => {
  const result = designRwhSystem({
    roofAreaM2: 150,
    pavedOpenAreaM2: 50,
    plotAreaM2: 200,
    monthlyRainfallMm: [2, 5, 10, 45, 110, 80, 105, 130, 195, 165, 55, 18],
    groundwaterCategory: "over_exploited",
    postMonsoonWaterDepthM: 1.8, // < 3.0 m unsafe for recharge
    jurisdiction: "KA_BENGALURU_BWSSB",
    buildingStatus: "new_or_post_2009",
  });

  assert.equal(result.strategy.rechargePermitted, false);
  assert.equal(result.strategy.recommendedMode, "store");
  assert.equal(result.rechargePit, null);
  assert.equal(result.bylaw.isMandatory, true);
  assert.equal(result.bylaw.minimumRequiredCapacityLitres, 3500); // 150*20 + 50*10
  assert.ok(result.strategy.safetyWarnings.some((w) => w.includes("live borewell")));
  assert.ok(result.strategy.safetyWarnings.some((w) => w.includes("shallower than 3 m")));
});

test("CGWB recharge pit porosity & Rational Method peak runoff", () => {
  const pit = calculateRechargePitSpec({
    roofAreaM2: 120,
    runoffCoefficient: 0.85,
    designIntensityMmPerHr: 75,
    soilGroup: "B",
  });

  assert.equal(pit.mediaPorosity, 0.35);
  assert.equal(pit.stormRetentionLitres, 1912.5);
  assert.ok(pit.excavationVolumeM3 >= 2.0);

  const sumps = calculateSumpDimensionOptions(10000);
  assert.equal(sumps.length, 3);
  for (const s of sumps) {
    assert.ok(s.volumeLitres >= 10000);
  }

  const harvest = calculateHarvest({
    roofAreaM2: 100,
    pavedOpenAreaM2: 0,
    roofMaterial: "flat_rcc",
    monthlyRainfallMm: [0, 0, 0, 0, 0, 200, 300, 250, 150, 100, 0, 0],
    firstFlushMm: 1.0,
    designIntensityMmPerHr: 72,
    occupants: 4,
    demandTier: "non_potable_reuse",
    groundwaterCategory: "safe",
    postMonsoonWaterDepthM: 10,
    soilGroup: "B",
    shallowHardRock: false,
    waterloggingProne: false,
    groundwaterContaminated: false,
    jurisdiction: "INDIA_MBBL_GENERAL",
    buildingStatus: "new_or_post_2009",
    annualPropertyTaxInr: 0,
    waterTariffInrPerKl: 40,
    dataVersions: {},
  });
  // Q = 0.85 * 72 * 100 / 3600 = 1.7 L/s
  assert.equal(harvest.peakRunoffLitresPerSec, 1.7);
});
