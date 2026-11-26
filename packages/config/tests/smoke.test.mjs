import test from "node:test";
import assert from "node:assert/strict";
import baseConfig from "../eslint/base.mjs";

test("@varsha/config exports eslint baseConfig", () => {
  assert.ok(Array.isArray(baseConfig));
  assert.ok(baseConfig.length > 0);
});
