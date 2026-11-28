import assert from "node:assert/strict";
import test from "node:test";
import {
  K_ANONYMITY_MIN_INSTALLATIONS,
  computeUltrasonicTankTelemetry,
  filterPublicKAnonymousAggregates,
} from "../dist/index.js";

test("Ultrasonic tank telemetry computes accurate depth, fill %, litres, and alerts", () => {
  // 200 cm tank + 15 cm offset: 20 cm air gap => 195 cm water => 97.5% full => near_full_overflow
  const full = computeUltrasonicTankTelemetry({
    deviceUid: "ESP32-TEST-01",
    recordedAt: "2026-07-15T12:00:00Z",
    distanceCm: 20,
    tankHeightCm: 200,
    sensorOffsetCm: 15,
    tankCapacityLitres: 10000,
    batteryMv: 3950,
    rssiDbm: -65,
  });
  assert.equal(full.fillPct, 97.5);
  assert.equal(full.volumeLitres, 9750);
  assert.equal(full.alertStatus, "near_full_overflow");

  // Low battery triggers alert even at nominal water level
  const lowBat = computeUltrasonicTankTelemetry({
    deviceUid: "ESP32-TEST-02",
    recordedAt: "2026-07-15T12:00:00Z",
    distanceCm: 115,
    tankHeightCm: 200,
    sensorOffsetCm: 15,
    tankCapacityLitres: 10000,
    batteryMv: 3250,
    rssiDbm: -70,
  });
  assert.equal(lowBat.fillPct, 50);
  assert.equal(lowBat.alertStatus, "battery_low");
});

test("Public impact aggregator enforces DPDP k-anonymity (>= 5 homes)", () => {
  assert.equal(K_ANONYMITY_MIN_INSTALLATIONS, 5);
  const filtered = filterPublicKAnonymousAggregates([
    {
      geoLevel: "ward",
      geoCode: "KA-BBMP-W082",
      label: "Indiranagar Ward 82",
      stateName: "Karnataka",
      periodMonth: "2026-10",
      installationCount: 142,
      compliantPct: 78,
      estLitresSaved: 11_400_000,
      estCo2KgSaved: 8288,
      groundwaterStage: "over_exploited",
    },
    {
      geoLevel: "ward",
      geoCode: "KA-SMALL-W01",
      label: "Small Village Ward (Hidden)",
      stateName: "Karnataka",
      periodMonth: "2026-10",
      installationCount: 3, // MUST BE SUPPRESSED (< 5)
      compliantPct: 60,
      estLitresSaved: 210_000,
      estCo2KgSaved: 153,
      groundwaterStage: "critical",
    },
  ]);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0]?.geoCode, "KA-BBMP-W082");
});
