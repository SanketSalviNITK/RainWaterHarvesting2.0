"use client";

import type { BuildingStatus, DemandTier, RoofMaterial } from "@varsha/data-contracts";
import { formatGroundwaterLabel, getGroundwaterTone } from "@varsha/design-system";
import {
  MONTH_LABELS,
  formatIndianNumber,
  formatInr,
  formatLitres,
  m2ToSqFt,
  sqFtToM2,
  type Locale,
  type UiMessages,
} from "@varsha/i18n";
import type { LiveTalukaProfile } from "@varsha/map-kit";
import { designRwhSystem } from "@varsha/rwh-engine";
import { useMemo, useState } from "react";

interface RwhCalculatorProps {
  profile: LiveTalukaProfile;
  locale: Locale;
  messages: UiMessages;
  initialRoofAreaM2: number;
  roofMaterial: RoofMaterial;
  onChangeRoofMaterial: (m: RoofMaterial) => void;
  onOpenTwin3d: () => void;
  onOpenMarketplace: () => void;
  onBackToMap: () => void;
}

const ROOF_MATERIALS: readonly { value: RoofMaterial; label: string }[] = [
  { value: "flat_rcc", label: "Flat RCC / Concrete Slab (C = 0.85)" },
  { value: "metal_sheet", label: "GI / Metal Sheet Roof (C = 0.90)" },
  { value: "sloped_tile", label: "Mangalore / Clay Tiles (C = 0.80)" },
  { value: "asbestos_other", label: "Fibre Cement / Other (C = 0.80)" },
];

const DEMAND_TIERS: readonly { value: DemandTier; label: string }[] = [
  { value: "non_potable_reuse", label: "Non-Potable Reuse (45 LPCD — Flushing/Cleaning)" },
  { value: "urban_full", label: "Full Urban Domestic (135 LPCD — CPHEEO)" },
  { value: "rural_jjm", label: "Rural Jal Jeevan Mission (55 LPCD)" },
];

export function RwhCalculator({
  profile,
  locale,
  messages,
  initialRoofAreaM2,
  roofMaterial,
  onChangeRoofMaterial,
  onOpenTwin3d,
  onOpenMarketplace,
  onBackToMap,
}: RwhCalculatorProps) {
  const [areaUnit, setAreaUnit] = useState<"m2" | "sqft">("m2");
  const [roofAreaM2, setRoofAreaM2] = useState(initialRoofAreaM2);
  const [pavedOpenAreaM2, setPavedOpenAreaM2] = useState(40);
  const [occupants, setOccupants] = useState(4);
  const [demandTier, setDemandTier] = useState<DemandTier>("non_potable_reuse");
  const [buildingStatus, setBuildingStatus] = useState<BuildingStatus>("new_or_post_2009");
  const [annualPropertyTaxInr, setAnnualPropertyTaxInr] = useState(12000);
  const [customTankLitres, setCustomTankLitres] = useState<number | null>(null);
  const [showCitations, setShowCitations] = useState(false);

  const design = useMemo(() => {
    return designRwhSystem({
      roofAreaM2: Math.max(10, roofAreaM2),
      pavedOpenAreaM2: Math.max(0, pavedOpenAreaM2),
      roofMaterial,
      monthlyRainfallMm: [...profile.monthlyRainfallMm],
      designIntensityMmPerHr: profile.designIntensityMmPerHr,
      occupants: Math.max(1, occupants),
      demandTier,
      selectedTankLitres: customTankLitres ?? undefined,
      groundwaterCategory: profile.groundwaterCategory,
      postMonsoonWaterDepthM: profile.postMonsoonWaterDepthM,
      soilGroup: profile.soilGroup,
      jurisdiction: profile.jurisdiction,
      buildingStatus,
      annualPropertyTaxInr,
      waterTariffInrPerKl: profile.waterTariffInrPerKl,
      dataVersions: profile.datasetVersions,
    });
  }, [
    roofAreaM2,
    pavedOpenAreaM2,
    roofMaterial,
    occupants,
    demandTier,
    customTankLitres,
    profile,
    buildingStatus,
    annualPropertyTaxInr,
  ]);

  const activeTankLitres = design.waterBalance.tankCapacityLitres;
  const year2Steps = design.waterBalance.steps.slice(12, 24);
  const months = MONTH_LABELS[locale];

  const maxBar = useMemo(() => {
    let m = 1000;
    for (const s of year2Steps) {
      m = Math.max(m, s.inflowLitres, s.demandLitres, activeTankLitres);
    }
    return m;
  }, [year2Steps, activeTankLitres]);

  const roofDisplayValue = areaUnit === "m2" ? roofAreaM2 : m2ToSqFt(roofAreaM2);
  const pavedDisplayValue = areaUnit === "m2" ? pavedOpenAreaM2 : m2ToSqFt(pavedOpenAreaM2);

  return (
    <section aria-label="Explainable RWH Design Calculator" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Context Bar */}
      <div className="card" style={{ padding: "12px 16px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
          <button type="button" onClick={onBackToMap} className="btn btn-outline">
            {messages.backToMap}
          </button>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              {profile.taluka.name} Taluka ({profile.taluka.district}, {profile.taluka.state})
            </div>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
              {formatIndianNumber(profile.annualRainfallMm)} mm/yr · {profile.aquiferLabel} · Engine v{design.engineVersion}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <span className={`pill pill-${getGroundwaterTone(profile.groundwaterCategory)}`}>
            CGWB: {formatGroundwaterLabel(profile.groundwaterCategory)}
          </span>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-outline no-print"
          >
            ⎙ Print / PDF Report
          </button>
          <button
            type="button"
            onClick={onOpenTwin3d}
            className="btn btn-outline no-print"
          >
            ⬡ Open 3D Twin
          </button>
          <button
            type="button"
            onClick={onOpenMarketplace}
            className="btn btn-outline no-print"
          >
            ★ Get Verified Quotes →
          </button>
          <button
            type="button"
            onClick={() => setShowCitations(true)}
            className="btn btn-primary no-print"
            style={{ padding: "7px 12px" }}
          >
            {messages.howCalculatedBtn}
          </button>
        </div>
      </div>

      {/* Main 12-Col Calculator Workspace */}
      <div className="grid-12">
        {/* LEFT 4 COLS: INPUT CONTROLS */}
        <div className="card card-pad col-span-4" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0, fontSize: 15 }}>{messages.calcTitle}</h2>
            <div className="seg-group" role="group" aria-label="Area unit toggle">
              <button
                type="button"
                onClick={() => setAreaUnit("m2")}
                className={`btn ${areaUnit === "m2" ? "btn-primary" : ""}`}
              >
                m²
              </button>
              <button
                type="button"
                onClick={() => setAreaUnit("sqft")}
                className={`btn ${areaUnit === "sqft" ? "btn-primary" : ""}`}
              >
                sq.ft
              </button>
            </div>
          </div>

          {/* Roof Area */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <label htmlFor="roof-area-input">{messages.roofAreaLabel}</label>
              <span className="mono" style={{ color: "#38bdf8", fontWeight: 700 }}>
                {formatIndianNumber(roofAreaM2)} m² ({formatIndianNumber(m2ToSqFt(roofAreaM2))} sq.ft)
              </span>
            </div>
            <input
              id="roof-area-input"
              type="number"
              min={areaUnit === "m2" ? 15 : 160}
              max={areaUnit === "m2" ? 50000 : 500000}
              value={roofDisplayValue}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isFinite(v) || v <= 0) return;
                setRoofAreaM2(areaUnit === "m2" ? v : sqFtToM2(v));
              }}
              className="text-input"
            />
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              {[
                { label: "100 m²", m2: 100 },
                { label: "2,400 sq.ft (KSCST)", m2: 223 },
                { label: "400 m² Apt", m2: 400 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setRoofAreaM2(p.m2)}
                  className="btn btn-outline"
                  style={{ fontSize: 11, padding: "3px 8px" }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Paved Area */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <label htmlFor="paved-area-input">{messages.pavedAreaLabel}</label>
              <span className="mono" style={{ color: "var(--muted-fg)" }}>
                {formatIndianNumber(pavedOpenAreaM2)} m²
              </span>
            </div>
            <input
              id="paved-area-input"
              type="number"
              min={0}
              max={50000}
              value={pavedDisplayValue}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isFinite(v) || v < 0) return;
                setPavedOpenAreaM2(areaUnit === "m2" ? v : sqFtToM2(v));
              }}
              className="text-input"
            />
          </div>

          {/* Roof Material */}
          <div>
            <label htmlFor="roof-material-select" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
              {messages.roofMaterialLabel}
            </label>
            <select
              id="roof-material-select"
              value={roofMaterial}
              onChange={(e) => onChangeRoofMaterial(e.target.value as RoofMaterial)}
              className="text-input"
            >
              {ROOF_MATERIALS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Occupants & Demand Tier */}
          <div className="grid-2">
            <div>
              <label htmlFor="occupants-input" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                {messages.occupantsLabel}
              </label>
              <input
                id="occupants-input"
                type="number"
                min={1}
                max={200}
                value={occupants}
                onChange={(e) => setOccupants(Math.max(1, Math.round(Number(e.target.value) || 1)))}
                className="text-input"
              />
            </div>
            <div>
              <label htmlFor="tax-input" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                Property Tax (₹/yr)
              </label>
              <input
                id="tax-input"
                type="number"
                min={0}
                step={1000}
                value={annualPropertyTaxInr}
                onChange={(e) => setAnnualPropertyTaxInr(Math.max(0, Number(e.target.value) || 0))}
                className="text-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="demand-tier-select" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
              {messages.demandTierLabel}
            </label>
            <select
              id="demand-tier-select"
              value={demandTier}
              onChange={(e) => setDemandTier(e.target.value as DemandTier)}
              className="text-input"
            >
              {DEMAND_TIERS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="building-status-select" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
              Building Status (BWSSB / UDCPR Check)
            </label>
            <select
              id="building-status-select"
              value={buildingStatus}
              onChange={(e) => setBuildingStatus(e.target.value as BuildingStatus)}
              className="text-input"
            >
              <option value="new_or_post_2009">New / Post-2009 Construction</option>
              <option value="existing_pre_2009">Existing Pre-2009 Building</option>
            </select>
          </div>

          {/* Interactive Tank Slider */}
          <div className="subcard-accent">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12 }}>
              <label htmlFor="tank-slider" style={{ fontWeight: 700 }}>
                {messages.tankSliderLabel}
              </label>
              <span className="mono" style={{ color: "#38bdf8", fontWeight: 700 }}>
                {formatIndianNumber(activeTankLitres)} L
              </span>
            </div>
            <input
              id="tank-slider"
              type="range"
              min={1000}
              max={50000}
              step={1000}
              value={Math.min(50000, Math.max(1000, activeTankLitres))}
              onChange={(e) => setCustomTankLitres(Number(e.target.value))}
              className="range-slider"
              style={{ marginTop: 8 }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "var(--muted-fg)", marginTop: 4 }}>
              <span>
                {messages.recommendedTankBadge}: {formatIndianNumber(design.recommendedTankLitres)} L
              </span>
              {customTankLitres !== null && (
                <button
                  type="button"
                  onClick={() => setCustomTankLitres(null)}
                  className="btn btn-outline"
                  style={{ fontSize: 10, padding: "2px 6px" }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Bylaw Compliance Card */}
          <div className="subcard">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 700 }}>{messages.bylawComplianceTitle}</span>
              <span className={`pill ${design.bylaw.isMandatory ? "pill-amber" : "pill-emerald"}`}>
                {design.bylaw.isMandatory ? "Mandatory" : "Voluntary"}
              </span>
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#7dd3fc" }}>{design.bylaw.ruleName}</div>
            <p style={{ margin: "4px 0", fontSize: 12, color: "var(--muted-fg)", lineHeight: 1.45 }}>
              {design.bylaw.summary}
            </p>
            {design.bylaw.estimatedAnnualRebateInr > 0 && (
              <div className="mono" style={{ fontSize: 11, color: "var(--emerald)", marginTop: 4 }}>
                Estimated Property Tax Rebate: {formatInr(design.bylaw.estimatedAnnualRebateInr)}/yr
              </div>
            )}
            <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 6 }}>
              {design.bylaw.sourceCitation}
            </div>
          </div>
        </div>

        {/* RIGHT 8 COLS: KPIs, 2-YEAR CHART, KSCST STRUCTURES, BOM */}
        <div className="col-span-8" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* 4 KPI Cards */}
          <div className="grid-4">
            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.netAnnualHarvest}</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: "#38bdf8", margin: "4px 0" }}>
                {formatLitres(design.harvest.totalNetHarvestLitres)}
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                Peak {design.harvest.peakRunoffLitresPerSec} L/s · {design.harvest.recommendedDownpipeDiameterMm} mm pipe
              </div>
            </div>

            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.tankReliability}</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: "var(--emerald)", margin: "4px 0" }}>
                {design.waterBalance.volumetricReliabilityPct}%
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                {design.waterBalance.sustainabilityStatus.replace(/_/g, " ")}
              </div>
            </div>

            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.estimatedCapex}</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700, margin: "4px 0" }}>
                {formatInr(design.economics.capexMidInr)}
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                Range {formatInr(design.economics.capexMinInr)} – {formatInr(design.economics.capexMaxInr)}
              </div>
            </div>

            <div className="card card-pad">
              <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.paybackPeriod}</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: "var(--amber)", margin: "4px 0" }}>
                {design.economics.paybackYearsMid !== null ? `${design.economics.paybackYearsMid} yrs` : "N/A"}
              </div>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                {messages.co2Avoided}: {design.economics.annualCo2SavedKg} kg
              </div>
            </div>
          </div>

          {/* Year-2 Monthly Water Balance Chart */}
          <div className="card card-pad">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 14 }}>{messages.waterBalanceTitle}</h3>
                <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 2 }}>
                  Cite: Appropedia / To Catch the Rain 2-Year Cyclic Model · Tank = {formatIndianNumber(activeTankLitres)} L
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, fontSize: 11 }}>
                <span style={{ color: "#38bdf8" }}>■ Inflow</span>
                <span style={{ color: "#fbbf24" }}>■ Demand</span>
                <span style={{ color: "#34d399" }}>━ Tank Level</span>
              </div>
            </div>

            <svg viewBox="0 0 720 200" style={{ width: "100%", height: "auto" }} role="img" aria-label="Monthly rainwater inflow, demand, and storage tank level chart">
              <line x1="36" y1="165" x2="706" y2="165" stroke="var(--border)" strokeWidth="1" />
              <line x1="36" y1="20" x2="706" y2="20" stroke="var(--border)" strokeWidth="0.6" strokeDasharray="3 4" />
              <text x="6" y="24" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                {Math.round(maxBar / 1000)}kL
              </text>
              <text x="16" y="168" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                0
              </text>

              {year2Steps.map((step, i) => {
                const x = 48 + i * 55;
                const inflowH = Math.round((step.inflowLitres / maxBar) * 140);
                const demandH = Math.round((step.demandLitres / maxBar) * 140);
                return (
                  <g key={`m-${i}`}>
                    <rect x={x} y={165 - inflowH} width="16" height={inflowH} fill="#0ea5e9" rx="2" opacity="0.88" />
                    <rect x={x + 19} y={165 - demandH} width="14" height={demandH} fill="#fbbf24" rx="2" opacity="0.78" />
                    <text x={x + 16} y="185" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">
                      {months[i] ?? i + 1}
                    </text>
                  </g>
                );
              })}

              {/* End-of-month tank storage level polyline */}
              <polyline
                fill="none"
                stroke="#34d399"
                strokeWidth="2.4"
                points={year2Steps
                  .map((s, i) => `${48 + i * 55 + 16},${165 - Math.round((s.endVolumeLitres / maxBar) * 140)}`)
                  .join(" ")}
              />
              {year2Steps.map((s, i) => (
                <circle
                  key={`pt-${i}`}
                  cx={48 + i * 55 + 16}
                  cy={165 - Math.round((s.endVolumeLitres / maxBar) * 140)}
                  r="3.2"
                  fill="#34d399"
                />
              ))}
            </svg>
          </div>

          {/* KSCST Structures: Sump Dimensions + Ring Well Options */}
          <div className="grid-2">
            <div className="card card-pad">
              <h3 style={{ margin: "0 0 8px", fontSize: 13 }}>{messages.sumpTableTitle}</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Length</th>
                    <th>Width</th>
                    <th>Depth</th>
                    <th>Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {design.sumpDimensionOptions.map((opt, idx) => (
                    <tr key={`sump-${idx}`}>
                      <td className="mono">{opt.lengthM} m</td>
                      <td className="mono">{opt.widthM} m</td>
                      <td className="mono">{opt.depthM} m</td>
                      <td className="mono">{formatIndianNumber(opt.volumeLitres)} L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 8 }}>
                First-flush diverter: {formatIndianNumber(design.harvest.firstFlushDiverterLitres)} L · Cite: KSCST (AR Shivakumar)
              </div>
            </div>

            <div className="card card-pad">
              <h3 style={{ margin: "0 0 8px", fontSize: 13 }}>{messages.ringWellTableTitle}</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Diameter</th>
                    <th>Design Depth</th>
                    <th>Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {design.ringWellOptions.map((rw) => (
                    <tr key={`rw-${rw.diameterM}`}>
                      <td className="mono">
                        {rw.diameterM} m ({rw.diameterFt} ft)
                      </td>
                      <td className="mono" style={{ color: "#38bdf8", fontWeight: 700 }}>
                        {rw.designDepthM} m {rw.enforcedMinimumDepth ? "(min 3 m)" : ""}
                      </td>
                      <td className="mono">{formatIndianNumber(rw.effectiveVolumeLitres)} L</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 8 }}>
                Mode: <strong>{design.strategy.recommendedMode.toUpperCase()}</strong> · Cite: KSCST &amp; BWSSB Sec 72A
              </div>
            </div>
          </div>

          {/* Safety Guardrails + Bill of Materials */}
          <div className="card card-pad" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <h3 style={{ margin: "0 0 6px", fontSize: 13 }}>{messages.safetyWarningsTitle}</h3>
              <p style={{ margin: "0 0 6px", fontSize: 12, color: "var(--muted-fg)" }}>{design.strategy.rationale}</p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: "var(--amber)", lineHeight: 1.5 }}>
                {design.strategy.safetyWarnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>

            <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
              <h3 style={{ margin: "0 0 8px", fontSize: 13 }}>Indicative Bill of Materials (SOR Reference)</h3>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Qty</th>
                    <th>Mid Estimate</th>
                  </tr>
                </thead>
                <tbody>
                  {design.economics.bom.map((row) => (
                    <tr key={row.code}>
                      <td>{row.item}</td>
                      <td className="mono">
                        {formatIndianNumber(row.quantity, 1)} {row.unit}
                      </td>
                      <td className="mono">{formatInr(row.totalMidInr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* "How was this calculated?" Citation & Provenance Drawer */}
      {showCitations && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={messages.citationsTitle}
          onClick={() => setShowCitations(false)}
        >
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 16 }}>{messages.citationsTitle}</h2>
                <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)", marginTop: 2 }}>
                  @varsha/rwh-engine v{design.engineVersion}
                </div>
              </div>
              <button type="button" onClick={() => setShowCitations(false)} className="btn btn-outline">
                {messages.closeDrawer}
              </button>
            </div>

            {design.explanations.map((exp) => (
              <div key={exp.id} className="subcard" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong style={{ fontSize: 13 }}>{exp.title}</strong>
                  <span className="pill pill-sky mono">{exp.citationId}</span>
                </div>
                <div className="mono" style={{ fontSize: 11, color: "#7dd3fc", background: "var(--card)", padding: "6px 8px", borderRadius: 6 }}>
                  {exp.formula}
                </div>
                <div className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                  Result: {typeof exp.result === "number" ? formatIndianNumber(exp.result, 2) : exp.result} {exp.unit}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted-fg)", lineHeight: 1.45 }}>
                  <strong>Source:</strong> {exp.citationText}
                </div>
                {exp.datasetVersion && (
                  <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                    Dataset version: {exp.datasetVersion}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
