import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

test("@varsha/web skeleton files exist", () => {
  assert.ok(existsSync(resolve("app/layout.tsx")));
  assert.ok(existsSync(resolve("app/page.tsx")));
  assert.ok(existsSync(resolve("locales/en.json")));
  assert.ok(existsSync(resolve("locales/hi.json")));
  assert.ok(existsSync(resolve("locales/mr.json")));
});
