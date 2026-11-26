import test from "node:test";
import assert from "node:assert/strict";

test("@varsha/data-contracts entry point loads", async () => {
  const mod = await import("../dist/index.js");
  assert.equal(typeof mod, "object");
});
