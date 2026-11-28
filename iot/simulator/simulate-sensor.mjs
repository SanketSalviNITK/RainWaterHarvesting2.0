/**
 * Local ESP32 Ultrasonic Tank Sensor Telemetry Simulator (Zero External Dependencies)
 *
 * Usage:
 *   node iot/simulator/simulate-sensor.mjs [--post http://localhost:3000/api/v1/iot/ingest]
 */
const postIdx = process.argv.indexOf("--post");
const targetUrl = postIdx >= 0 ? process.argv[postIdx + 1] : null;

const scenario = [
  { label: "Pre-monsoon morning", distanceCm: 175, batteryMv: 3980, rssiDbm: -64 },
  { label: "Monsoon cloudburst (+28 mm)", distanceCm: 72, batteryMv: 3960, rssiDbm: -67 },
  { label: "Sump full — overflowing to ring well", distanceCm: 20, batteryMv: 3950, rssiDbm: -66 },
];

for (const step of scenario) {
  const payload = {
    deviceUid: "ESP32-VARSHA-SIM-01",
    sensorModel: "esp32_ultrasonic_v1",
    recordedAt: new Date().toISOString(),
    distanceCm: step.distanceCm,
    tankHeightCm: 200,
    sensorOffsetCm: 15,
    tankCapacityLitres: 10000,
    batteryMv: step.batteryMv,
    rssiDbm: step.rssiDbm,
  };

  if (targetUrl) {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    console.log(`[${step.label}] HTTP ${res.status}:`, body);
  } else {
    console.log(`[${step.label}]`, JSON.stringify(payload));
  }
}
