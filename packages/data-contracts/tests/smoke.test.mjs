import test from "node:test";
import assert from "node:assert/strict";
import { RwhDesignInputSchema } from "../dist/index.js";

test("@varsha/data-contracts validates valid RwhDesignInput with defaults", () => {
  const parsed = RwhDesignInputSchema.parse({
    roofAreaM2: 150,
    monthlyRainfallMm: [2, 1, 5, 30, 100, 120, 140, 160, 180, 150, 50, 12],
  });

  assert.equal(parsed.roofAreaM2, 150);
  assert.equal(parsed.roofMaterial, "flat_rcc");
  assert.equal(parsed.firstFlushMm, 1.0);
  assert.equal(parsed.occupants, 4);
});

test("@varsha/data-contracts rejects invalid rainfall array length and negative area", () => {
  const res = RwhDesignInputSchema.safeParse({
    roofAreaM2: -10,
    monthlyRainfallMm: [10, 20],
  });

  assert.equal(res.success, false);
});
