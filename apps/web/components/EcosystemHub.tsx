"use client";

import {
  K_ANONYMITY_MIN_INSTALLATIONS,
  computeUltrasonicTankTelemetry,
  filterPublicKAnonymousAggregates,
  type CsrFundingProject,
} from "@varsha/data-contracts";
import { formatGroundwaterLabel, getGroundwaterTone } from "@varsha/design-system";
import { formatIndianNumber, formatInr, formatLitres } from "@varsha/i18n";
import { useMemo, useState } from "react";
import {
  CSR_FUNDING_PROJECTS,
  RAW_WARD_IMPACT_AGGREGATES,
  SCHOOL_CHALLENGE_LEADERBOARD,
} from "../lib/ecosystem-seed";
import { isGoogleSheetsConnected, postToVarshaSheet, withBasePath } from "../lib/sheets-db";

interface EcosystemHubProps {
  onBackToMap: () => void;
}

type EcosystemTab = "iot" | "wards" | "csr";

export function EcosystemHub({ onBackToMap }: EcosystemHubProps) {
  const [tab, setTab] = useState<EcosystemTab>("iot");

  // ESP32 Ultrasonic Sensor live twin state
  const [tankHeightCm, setTankHeightCm] = useState(200);
  const [tankCapacityL, setTankCapacityL] = useState(10000);
  const [distanceCm, setDistanceCm] = useState(72);
  const [batteryMv, setBatteryMv] = useState(3940);
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  // CSR pledge simulation state
  const [csrProjects, setCsrProjects] = useState<CsrFundingProject[]>(() => [
    ...CSR_FUNDING_PROJECTS,
  ]);
  const [pledgeMessage, setPledgeMessage] = useState<string | null>(null);

  const telemetry = useMemo(
    () =>
      computeUltrasonicTankTelemetry({
        deviceUid: "ESP32-VARSHA-HOME-01",
        recordedAt: new Date().toISOString(),
        distanceCm,
        tankHeightCm,
        sensorOffsetCm: 15,
        tankCapacityLitres: tankCapacityL,
        batteryMv,
        rssiDbm: -64,
      }),
    [distanceCm, tankHeightCm, tankCapacityL, batteryMv],
  );

  const publicWards = useMemo(
    () => filterPublicKAnonymousAggregates(RAW_WARD_IMPACT_AGGREGATES),
    [],
  );
  const suppressedWardCount = RAW_WARD_IMPACT_AGGREGATES.length - publicWards.length;

  const wardTotals = useMemo(
    () =>
      publicWards.reduce(
        (acc, w) => ({
          installations: acc.installations + w.installationCount,
          litres: acc.litres + w.estLitresSaved,
          co2Kg: acc.co2Kg + w.estCo2KgSaved,
        }),
        { installations: 0, litres: 0, co2Kg: 0 },
      ),
    [publicWards],
  );

  const handleTestIngestApi = async () => {
    setPosting(true);
    try {
      const result = await postToVarshaSheet("iot_ingest", {
        deviceUid: "ESP32-VARSHA-HOME-01",
        sensorModel: "esp32_ultrasonic_v1",
        recordedAt: new Date().toISOString(),
        distanceCm,
        tankHeightCm,
        sensorOffsetCm: 15,
        tankCapacityLitres: tankCapacityL,
        batteryMv,
        rssiDbm: -64,
      });
      setApiResponse(
        `${result.mode === "google_sheets" ? "Google Sheets" : "Local Queue"} · ${result.message} · ${JSON.stringify(telemetry)}`,
      );
    } finally {
      setPosting(false);
    }
  };

  const handleCsrPledge = (projectId: string, amountInr: number) => {
    setCsrProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? { ...p, fundedInr: Math.min(p.budgetInr, p.fundedInr + amountInr) }
          : p,
      ),
    );
    void postToVarshaSheet("csr_pledge", { projectId, amountInr });
    setPledgeMessage(
      `✓ CSR grant pledge of ${formatInr(amountInr)} recorded (${isGoogleSheetsConnected() ? "Google Sheets" : "local preview"}).`,
    );
  };

  const alertPillClass =
    telemetry.alertStatus === "ok"
      ? "pill-emerald"
      : telemetry.alertStatus === "near_full_overflow"
        ? "pill-sky"
        : telemetry.alertStatus === "low_storage"
          ? "pill-amber"
          : "pill-rose";

  return (
    <section aria-label="Varsha Phase 4 Ecosystem Hub" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Sub-header */}
      <div className="card" style={{ padding: "12px 16px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
          <button type="button" onClick={onBackToMap} className="btn btn-outline">
            ← India Map
          </button>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              Phase 4 Ecosystem · IoT Sensors, Ward Compliance &amp; CSR Funding
            </div>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
              ESP32 JSN-SR04T Telemetry · DPDP k-Anonymous Aggregates (≥ {K_ANONYMITY_MIN_INSTALLATIONS} homes) · Open Impact JSON API
            </div>
          </div>
        </div>

        <div className="seg-group" role="tablist" aria-label="Ecosystem modules">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "iot"}
            onClick={() => setTab("iot")}
            className={`btn ${tab === "iot" ? "btn-primary" : ""}`}
          >
            1. ESP32 Tank Sensor
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "wards"}
            onClick={() => setTab("wards")}
            className={`btn ${tab === "wards" ? "btn-primary" : ""}`}
          >
            2. Municipal Wards
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "csr"}
            onClick={() => setTab("csr")}
            className={`btn ${tab === "csr" ? "btn-primary" : ""}`}
          >
            3. CSR &amp; Schools
          </button>
        </div>
      </div>

      {/* TAB 1: ESP32 ULTRASONIC TANK SENSOR */}
      {tab === "iot" && (
        <div className="grid-12">
          <div className="card card-pad col-span-6" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 16 }}>ESP32 Waterproof Ultrasonic Sensor Twin</h2>
              <span className={`pill ${alertPillClass}`}>{telemetry.alertStatus.replace(/_/g, " ")}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 16, alignItems: "center" }}>
              {/* Live Tank Gauge SVG */}
              <svg viewBox="0 0 140 190" style={{ width: 145, height: 190 }}>
                <rect x="20" y="18" width="100" height="154" rx="6" fill="#061325" stroke="#38bdf8" strokeWidth="2" />
                {/* Ultrasonic transducer mounted at top */}
                <rect x="54" y="10" width="32" height="10" rx="2" fill="#94a3b8" />
                {/* Ultrasonic sound wave cone */}
                <line
                  x1="70"
                  y1="22"
                  x2="70"
                  y2={170 - Math.round((148 * telemetry.fillPct) / 100)}
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                {/* Water volume */}
                <rect
                  x="23"
                  y={170 - Math.round((148 * telemetry.fillPct) / 100)}
                  width="94"
                  height={Math.round((148 * telemetry.fillPct) / 100)}
                  fill="#0ea5e9"
                  opacity="0.86"
                />
                <text x="70" y="110" textAnchor="middle" fill="#f0f9ff" fontSize="18" fontWeight="800">
                  {telemetry.fillPct}%
                </text>
                <text x="70" y="186" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                  {formatIndianNumber(telemetry.volumeLitres)} L / {formatIndianNumber(tankCapacityL)} L
                </text>
              </svg>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <label htmlFor="iot-dist">Ultrasonic Air-Gap Distance</label>
                    <strong className="mono" style={{ color: "#fbbf24" }}>{distanceCm} cm</strong>
                  </div>
                  <input
                    id="iot-dist"
                    type="range"
                    min={15}
                    max={tankHeightCm + 15}
                    value={distanceCm}
                    onChange={(e) => setDistanceCm(Number(e.target.value))}
                    className="range-slider"
                  />
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <label htmlFor="iot-bat">LiFePO4 Battery Voltage</label>
                    <strong className="mono" style={{ color: batteryMv < 3400 ? "var(--rose)" : "var(--emerald)" }}>
                      {batteryMv} mV
                    </strong>
                  </div>
                  <input
                    id="iot-bat"
                    type="range"
                    min={3100}
                    max={4200}
                    step={20}
                    value={batteryMv}
                    onChange={(e) => setBatteryMv(Number(e.target.value))}
                    className="range-slider"
                  />
                </div>

                <div className="grid-2">
                  <div>
                    <label htmlFor="iot-ht" style={{ display: "block", fontSize: 11, color: "var(--muted-fg)" }}>
                      Tank Height (cm)
                    </label>
                    <input
                      id="iot-ht"
                      type="number"
                      min={80}
                      max={400}
                      value={tankHeightCm}
                      onChange={(e) => setTankHeightCm(Math.max(80, Number(e.target.value) || 200))}
                      className="text-input mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="iot-cap" style={{ display: "block", fontSize: 11, color: "var(--muted-fg)" }}>
                      Capacity (L)
                    </label>
                    <input
                      id="iot-cap"
                      type="number"
                      min={1000}
                      max={100000}
                      step={1000}
                      value={tankCapacityL}
                      onChange={(e) => setTankCapacityL(Math.max(1000, Number(e.target.value) || 10000))}
                      className="text-input mono"
                    />
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  <button type="button" onClick={() => setDistanceCm(195)} className="btn btn-outline" style={{ fontSize: 11 }}>
                    Dry Sump (10%)
                  </button>
                  <button type="button" onClick={() => setDistanceCm(20)} className="btn btn-outline" style={{ fontSize: 11 }}>
                    Monsoon Burst (97%)
                  </button>
                  <button type="button" onClick={() => setBatteryMv(3250)} className="btn btn-outline" style={{ fontSize: 11 }}>
                    Low Battery Test
                  </button>
                </div>
              </div>
            </div>

            <div className="subcard" style={{ fontSize: 12 }}>
              <strong>Live Alert Engine:</strong> {telemetry.alertMessage}
            </div>
          </div>

          <aside className="card card-pad col-span-6" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>Open-Hardware Firmware &amp; Live API Test</h2>
            <p style={{ margin: 0, fontSize: 12, color: "var(--muted-fg)", lineHeight: 1.45 }}>
              Flash <span className="mono">iot/firmware/varsha_esp32_ultrasonic.ino</span> to any ₹650 ESP32 +
              JSN-SR04T waterproof sensor kit, or run <span className="mono">node iot/simulator/simulate-sensor.mjs</span>.
              Readings stay owner-private under <span className="mono">0005_iot_and_impact.sql</span> RLS.
            </p>

            <pre
              className="subcard mono"
              style={{ margin: 0, fontSize: 11, overflowX: "auto", color: "#7dd3fc", lineHeight: 1.45 }}
            >
{JSON.stringify(
  {
    deviceUid: "ESP32-VARSHA-HOME-01",
    sensorModel: "esp32_ultrasonic_v1",
    distanceCm,
    tankHeightCm,
    sensorOffsetCm: 15,
    tankCapacityLitres: tankCapacityL,
    batteryMv,
    rssiDbm: -64,
  },
  null,
  2,
)}
            </pre>

            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={handleTestIngestApi}
                disabled={posting}
                className="btn btn-primary"
                style={{ padding: "8px 14px" }}
              >
                {posting ? "Syncing…" : "Log Reading to Google Sheets →"}
              </button>
              <a
                href={withBasePath("/api/v1/impact/")}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline"
                style={{ textDecoration: "none", padding: "8px 12px" }}
              >
                Open Public /api/v1/impact JSON ↗
              </a>
            </div>

            {apiResponse && (
              <div className="subcard-accent mono" style={{ fontSize: 11, color: "var(--emerald)", wordBreak: "break-all" }}>
                {apiResponse}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* TAB 2: MUNICIPAL WARD COMPLIANCE DASHBOARD */}
      {tab === "wards" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="grid-4">
            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>Verified RWH Installations</div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: "#38bdf8", marginTop: 4 }}>
                {formatIndianNumber(wardTotals.installations)}
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                Across {publicWards.length} public wards
              </div>
            </div>
            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>Annual Water Harvested</div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: "var(--emerald)", marginTop: 4 }}>
                {(wardTotals.litres / 10_000_000).toFixed(2)} Cr L
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                ≈ {formatIndianNumber(Math.round(wardTotals.litres / 6000))} water tankers
              </div>
            </div>
            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>Annual CO₂ Avoided (CEA)</div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: "var(--amber)", marginTop: 4 }}>
                {(wardTotals.co2Kg / 1000).toFixed(1)} t CO₂
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                0.727 kg CO₂/kWh · CEA v20
              </div>
            </div>
            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>DPDP Privacy Shield</div>
              <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
                k ≥ {K_ANONYMITY_MIN_INSTALLATIONS}
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--emerald)" }}>
                {suppressedWardCount} sparse hamlet suppressed
              </div>
            </div>
          </div>

          <div className="card card-pad">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: 15 }}>Municipal Ward Compliance &amp; Recharge Impact</h2>
              <a href={withBasePath("/api/v1/impact/")} target="_blank" rel="noreferrer" className="btn btn-outline" style={{ textDecoration: "none" }}>
                GET /api/v1/impact (Open JSON) ↗
              </a>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ward / Zone</th>
                  <th>CGWB Block</th>
                  <th>Homes</th>
                  <th>Bylaw Compliance</th>
                  <th>Est. Water Saved / Yr</th>
                  <th>CO₂ Avoided</th>
                </tr>
              </thead>
              <tbody>
                {publicWards.map((w) => (
                  <tr key={w.geoCode}>
                    <td>
                      <strong>{w.label}</strong>
                      <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                        {w.geoCode}
                      </div>
                    </td>
                    <td>
                      <span className={`pill pill-${getGroundwaterTone(w.groundwaterStage)}`}>
                        {formatGroundwaterLabel(w.groundwaterStage)}
                      </span>
                    </td>
                    <td className="mono">{formatIndianNumber(w.installationCount)}</td>
                    <td className="mono" style={{ color: w.compliantPct >= 75 ? "var(--emerald)" : "var(--amber)" }}>
                      {w.compliantPct}%
                    </td>
                    <td className="mono">{formatLitres(w.estLitresSaved)}</td>
                    <td className="mono">{formatIndianNumber(w.estCo2KgSaved)} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CSR WATER-STRESSED BLOCK FUNDING & SCHOOL CHALLENGE */}
      {tab === "csr" && (
        <div className="grid-12">
          <div className="col-span-7" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="subcard" style={{ fontSize: 12 }}>
              <strong style={{ color: "#38bdf8" }}>CSR / NGO Water-Stressed Block Mode:</strong> Prioritizes CGWB{" "}
              <strong style={{ color: "var(--amber)" }}>Over-Exploited</strong> &amp;{" "}
              <strong style={{ color: "var(--amber)" }}>Critical</strong> blocks with audited roof-harvest budgets and
              transparent ₹ per 1,000 L/yr impact metrics.
            </div>
            {pledgeMessage && (
              <div className="subcard-accent" style={{ fontSize: 12, color: "var(--emerald)" }}>
                {pledgeMessage}
              </div>
            )}

            {csrProjects.map((p) => {
              const pct = Math.min(100, Math.round((p.fundedInr / p.budgetInr) * 100));
              const costPerKl = Math.round((p.budgetInr / p.estAnnualLitresHarvested) * 1000);
              return (
                <div key={p.id} className="card card-pad" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15 }}>{p.title}</h3>
                      <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)", marginTop: 2 }}>
                        {p.blockName} Block ({p.districtName}, {p.stateName}) · {formatIndianNumber(p.studentsOrResidentsServed)} beneficiaries
                      </div>
                    </div>
                    <span className="pill pill-amber">{formatGroundwaterLabel(p.cgwbCategory)}</span>
                  </div>

                  <div className="grid-4" style={{ fontSize: 11 }}>
                    <div className="subcard">
                      <div style={{ color: "var(--muted-fg)" }}>Roof Area</div>
                      <div className="mono" style={{ fontWeight: 700 }}>{p.roofAreaM2} m²</div>
                    </div>
                    <div className="subcard">
                      <div style={{ color: "var(--muted-fg)" }}>Annual Harvest</div>
                      <div className="mono" style={{ fontWeight: 700, color: "#38bdf8" }}>{formatLitres(p.estAnnualLitresHarvested)}</div>
                    </div>
                    <div className="subcard">
                      <div style={{ color: "var(--muted-fg)" }}>Impact Cost</div>
                      <div className="mono" style={{ fontWeight: 700, color: "var(--emerald)" }}>₹{costPerKl}/kL·yr</div>
                    </div>
                    <div className="subcard">
                      <div style={{ color: "var(--muted-fg)" }}>Funded</div>
                      <div className="mono" style={{ fontWeight: 700 }}>{pct}%</div>
                    </div>
                  </div>

                  <div style={{ height: 7, background: "var(--bg)", borderRadius: 999, overflow: "hidden", border: "1px solid var(--border)" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: "var(--emerald)" }} />
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11 }}>
                    <span className="mono" style={{ color: "var(--muted-fg)" }}>
                      {formatInr(p.fundedInr)} / {formatInr(p.budgetInr)} · {p.citation}
                    </span>
                    <button
                      type="button"
                      disabled={pct >= 100}
                      onClick={() => handleCsrPledge(p.id, 25000)}
                      className="btn btn-primary"
                    >
                      {pct >= 100 ? "✓ Fully Funded" : "+ Pledge ₹25,000"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="card card-pad col-span-5" style={{ display: "flex", flexDirection: "column", gap: 12, height: "fit-content" }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>School Rainwater Challenge Leaderboard</h2>
            <p style={{ margin: 0, fontSize: 12, color: "var(--muted-fg)" }}>
              Student eco-clubs mapping school rooftops, building KSCST recharge wells, and streaming live ESP32 sump telemetry.
            </p>
            {SCHOOL_CHALLENGE_LEADERBOARD.map((s, idx) => (
              <div key={s.id} className="subcard" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>
                    #{idx + 1} {s.schoolName}
                  </strong>
                  <span className="pill pill-emerald mono">{formatLitres(s.annualHarvestLitres)}/yr</span>
                </div>
                <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
                  {s.city}, {s.state} · {s.studentsParticipated} students · {s.rechargeWellsBuilt} ring wells · {s.verifiedSensorsCount} ESP32 sensors
                </div>
              </div>
            ))}
          </aside>
        </div>
      )}
    </section>
  );
}
