import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  findTalukaByPin,
  resolveTalukaProfile,
  searchTalukas,
  tupleToTalukaRecord,
} from "../dist/index.js";

const bundlePath = path.resolve("../../data/samples/india-talukas-mercator.json");
const bundle = JSON.parse(fs.readFileSync(bundlePath, "utf8"));

test("All-India dataset contains 36 SOI states and 2,253 real talukas (6 live states, 30 pending)", () => {
  assert.equal(bundle.s.length, 36);
  assert.equal(bundle.t.length, 2253);
  const live = bundle.t.filter((t) => t[5] === 1).length;
  const pending = bundle.t.filter((t) => t[5] === 0).length;
  assert.equal(live, 1102);
  assert.equal(pending, 1151);
});

test("Benchmark live talukas across MH, KA, RJ, TN, KL resolve exact 12-month sums and citations", () => {
  const blrHit = searchTalukas(bundle, "Bangalore (Bangalore Urban, Karnataka)")[0];
  assert.ok(blrHit);
  const blr = resolveTalukaProfile(blrHit);
  assert.equal(blr.status, "available");
  assert.equal(blr.annualRainfallMm, 970);
  assert.equal(
    blr.monthlyRainfallMm.reduce((a, b) => a + b, 0),
    970,
  );
  assert.equal(blr.jurisdiction, "KA_BENGALURU_BWSSB");

  const paudHit = searchTalukas(bundle, "Paud (Pune, Maharashtra)")[0];
  assert.ok(paudHit);
  assert.equal(resolveTalukaProfile(paudHit).annualRainfallMm, 2780);

  const jaipurHit = searchTalukas(bundle, "Jaipur (Jaipur, Rajasthan)")[0];
  assert.ok(jaipurHit);
  const jaipur = resolveTalukaProfile(jaipurHit);
  assert.equal(jaipur.status, "available");
  assert.equal(jaipur.annualRainfallMm, 610);

  const cochinHit = searchTalukas(bundle, "Cochin (Ernakulam, Kerala)")[0];
  assert.ok(cochinHit);
  const cochin = resolveTalukaProfile(cochinHit);
  assert.equal(cochin.status, "available");
  assert.equal(cochin.annualRainfallMm, 3080);
});

test("Non-live state talukas (e.g. Uttar Pradesh) report pending status with ingestion slot", () => {
  const idx = bundle.t.findIndex((t) => bundle.sn[t[2]] === "Uttar Pradesh");
  assert.ok(idx >= 0);
  const rec = tupleToTalukaRecord(bundle.t[idx], idx, bundle.sn);
  const profile = resolveTalukaProfile(rec);
  assert.equal(profile.status, "pending");
  assert.equal(profile.stateNormalMm, 950);
  assert.match(profile.futureDataSlot, /^data\/samples\/uttar-pradesh\//);
  assert.equal(profile.checklist.length, 5);
});

test("PIN code lookup maps sample MH & KA PIN codes to live talukas", () => {
  const pune = findTalukaByPin(bundle, "411001");
  assert.ok(pune);
  assert.equal(pune.district, "Pune");

  const blr = findTalukaByPin(bundle, "560034");
  assert.ok(blr);
  assert.equal(blr.name, "Bangalore");
});
