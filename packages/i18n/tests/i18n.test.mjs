import assert from "node:assert/strict";
import test from "node:test";
import {
  LOCALES,
  formatIndianNumber,
  formatInr,
  formatLitres,
  getMessages,
  m2ToSqFt,
  sqFtToM2,
} from "../dist/index.js";

test("Indian number and INR formatters use en-IN lakh grouping", () => {
  assert.equal(formatIndianNumber(125000), "1,25,000");
  assert.equal(formatInr(125000), "₹1,25,000");
  assert.equal(formatLitres(223000), "2.23 Lakh L");
  assert.equal(formatLitres(82450), "82,450 L");
});

test("Area conversions match KSCST 100 m2 benchmark", () => {
  assert.equal(m2ToSqFt(100), 1076);
  assert.equal(sqFtToM2(2400), 223);
});

test("All three Phase 1 locales (en, hi, mr) have complete message parity", () => {
  assert.equal(LOCALES.length, 3);
  const enKeys = Object.keys(getMessages("en")).sort();
  for (const loc of LOCALES) {
    const msg = getMessages(loc.code);
    assert.deepEqual(Object.keys(msg).sort(), enKeys);
    for (const key of enKeys) {
      assert.ok(msg[key].length > 0, `Empty key ${key} in ${loc.code}`);
    }
  }
});
