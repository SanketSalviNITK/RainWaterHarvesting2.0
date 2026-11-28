import assert from "node:assert/strict";
import test from "node:test";
import {
  FOOTPRINT_PRESETS,
  buildDefaultPlacement,
  computePipeSegments,
  computePolygonAreaM2,
  disaggregateMonthlyToDaily,
  runDailyTimeMachine,
  validateComponentPlacement,
} from "../dist/index.js";

test("Shoelace polygon area computes exact areas for rectangular and L-shape roof presets", () => {
  const rect = FOOTPRINT_PRESETS.find((p) => p.id === "rectangle");
  assert.ok(rect);
  assert.equal(computePolygonAreaM2(rect.vertices), 120);

  const lShape = FOOTPRINT_PRESETS.find((p) => p.id === "l_shape");
  assert.ok(lShape);
  assert.equal(computePolygonAreaM2(lShape.vertices), 144);
});

test("Component placement validation flags ring well closer than 1.5 m to foundation", () => {
  const rect = FOOTPRINT_PRESETS[0];
  assert.ok(rect);
  const safePlacement = buildDefaultPlacement(rect.vertices);
  assert.equal(validateComponentPlacement(safePlacement, rect.vertices).length, 0);

  const pipes = computePipeSegments(safePlacement, rect.vertices);
  assert.equal(pipes.length, 3);
  assert.ok(pipes.every((p) => p.lengthM > 0));

  const unsafePlacement = {
    ...safePlacement,
    ring_well: { x: 6.5, y: 0 }, // only 0.5 m from x=6 wall
  };
  const issues = validateComponentPlacement(unsafePlacement, rect.vertices);
  assert.ok(issues.some((i) => i.component === "ring_well" && i.severity === "error"));
});

test("365-day daily rainfall disaggregation preserves exact annual rainfall total", () => {
  const blrMonthly = [2, 8, 15, 50, 108, 86, 112, 137, 212, 168, 56, 16];
  const daily = disaggregateMonthlyToDaily(blrMonthly);
  assert.equal(daily.length, 365);
  const sum = Math.round(daily.reduce((a, b) => a + b, 0));
  assert.equal(sum, 970);

  const sim = runDailyTimeMachine({
    monthlyRainfallMm: blrMonthly,
    roofAreaM2: 120,
    runoffCoefficient: 0.85,
    firstFlushMm: 1.0,
    tankCapacityLitres: 10000,
    dailyDemandLitres: 180,
    rechargePermitted: true,
  });
  assert.equal(sim.length, 365);
  assert.equal(sim[0]?.label, "Jan 1");
  assert.equal(sim[364]?.label, "Dec 31");
  assert.ok((sim[364]?.cumulativeHarvestLitres ?? 0) > 85000);
});
