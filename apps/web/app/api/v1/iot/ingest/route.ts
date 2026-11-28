import {
  SensorReadingPayloadSchema,
  computeUltrasonicTankTelemetry,
} from "@varsha/data-contracts";
import { NextResponse } from "next/server";

/**
 * POST /api/v1/iot/ingest
 * Validates ESP32 ultrasonic sensor payloads and returns computed tank telemetry & alerts.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = SensorReadingPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const telemetry = computeUltrasonicTankTelemetry(parsed.data);

  return NextResponse.json({
    accepted: true,
    deviceUid: parsed.data.deviceUid,
    recordedAt: parsed.data.recordedAt,
    telemetry,
  });
}
