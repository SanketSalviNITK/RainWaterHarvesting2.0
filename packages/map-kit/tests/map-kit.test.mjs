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

test("All-India dataset contains 36 SOI states and 2,247 real talukas (477 live, 1,770 pending)", () => {
  assert.equal(bundle.s.length, 36);
  assert.equal(bundle.t.length, 2247);
  const live = bundle.t.filter((t) => t[5] === 1).length;
  const pending = bundle.t.filter((t) => t[5] === 0).length;
  assert.equal(live, 477);
  assert.equal(pending, 1770);
});

test("Benchmark live talukas resolve exact 12-month rainfall sums and citations", () => {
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
  const paud = resolveTalukaProfile(paudHit);
  assert.equal(paud.status, "available");
  assert.equal(paud.annualRainfallMm, 2780);

  const baramatiHit = searchTalukas(bundle, "Baramati (Pune, Maharashtra)")[0];
  assert.ok(baramatiHit);
  const baramati = resolveTalukaProfile(baramatiHit);
  assert.equal(baramati.status, "available");
  assert.equal(baramati.annualRainfallMm, 480);
});

test("Non-MH/KA talukas report pending status with ingestion slot and state normal", () => {
  const idx = bundle.t.findIndex((t) => bundle.sn[t[2]] === "Rajasthan");
  assert.ok(idx >= 0);
  const rec = tupleToTalukaRecord(bundle.t[idx], idx, bundle.sn);
  const profile = resolveTalukaProfile(rec);
  assert.equal(profile.status, "pending");
  assert.equal(profile.stateNormalMm, 490);
  assert.match(profile.futureDataSlot, /^data\/samples\/rajasthan\//);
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
