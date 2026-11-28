import assert from "node:assert/strict";
import test from "node:test";
import {
  RAINFALL_COLD_SCALE,
  formatGroundwaterLabel,
  getColdMapColor,
  getGroundwaterTone,
} from "../dist/index.js";

test("Cold rainfall color scale maps dry-to-wet monotonically", () => {
  assert.equal(RAINFALL_COLD_SCALE.length, 6);
  assert.equal(getColdMapColor(480), "#bae6fd");
  assert.equal(getColdMapColor(760), "#7dd3fc");
  assert.equal(getColdMapColor(970), "#38bdf8");
  assert.equal(getColdMapColor(1650), "#0284c7");
  assert.equal(getColdMapColor(2780), "#1d4ed8");
  assert.equal(getColdMapColor(3850), "#1e1b4b");
});

test("Groundwater category helpers map labels and severity tones", () => {
  assert.equal(formatGroundwaterLabel("over_exploited"), "Over-Exploited");
  assert.equal(getGroundwaterTone("over_exploited"), "amber");
  assert.equal(getGroundwaterTone("safe"), "emerald");
});
