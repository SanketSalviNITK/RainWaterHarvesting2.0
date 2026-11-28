"use client";

import {
  BusinessProfileSchema,
  VerifiedReviewSchema,
  validateIndianGstin,
  validateUdyamNumber,
  type BusinessProfile,
  type BusinessServiceType,
  type InstallerQuote,
  type JobStatus,
  type MarketplaceJob,
  type QuoteRequest,
  type RoofMaterial,
  type VerifiedReview,
} from "@varsha/data-contracts";
import { formatIndianNumber, formatInr } from "@varsha/i18n";
import type { LiveTalukaProfile } from "@varsha/map-kit";
import { designRwhSystem } from "@varsha/rwh-engine";
import { useMemo, useState } from "react";
import {
  ILLUSTRATIVE_VERIFIED_BUSINESSES,
  generateIllustrativeQuotesForRfq,
  matchLocalBusinesses,
} from "../lib/marketplace-seed";
import { isGoogleSheetsConnected, postToVarshaSheet } from "../lib/sheets-db";

interface MarketplaceHubProps {
  profile: LiveTalukaProfile;
  roofAreaM2: number;
  roofMaterial: RoofMaterial;
  onBackToMap: () => void;
  onOpenCalculator: () => void;
}

type MarketplaceTab = "directory" | "quotes" | "jobs" | "onboard";

const JOB_PIPELINE: readonly JobStatus[] = ["requested", "surveyed", "quoted", "installing", "done"];

const SERVICE_OPTIONS: readonly { value: BusinessServiceType; label: string }[] = [
  { value: "installer", label: "Turnkey RWH Installer" },
  { value: "civil_contractor", label: "Precast Ring Well / Civil" },
  { value: "filter_maker", label: "Filter / First-Flush Maker" },
  { value: "tank_maker", label: "Tank / Sump Maker" },
  { value: "plumber", label: "Plumbing & Gutters" },
  { value: "consultant", label: "Hydrogeologist / Consultant" },
  { value: "maintenance", label: "Annual AMC & Cleaning" },
];

export function MarketplaceHub({
  profile,
  roofAreaM2,
  roofMaterial,
  onBackToMap,
  onOpenCalculator,
}: MarketplaceHubProps) {
  const [tab, setTab] = useState<MarketplaceTab>("directory");
  const [businesses, setBusinesses] = useState<BusinessProfile[]>(() => [
    ...ILLUSTRATIVE_VERIFIED_BUSINESSES,
  ]);
  const [selectedBizIds, setSelectedBizIds] = useState<string[]>([]);
  const [rfqNotes, setRfqNotes] = useState(
    "Prefer KSCST-compliant hollow precast RCC ring well and SS-304 PopUp filter. Please share site-survey availability.",
  );
  const [activeRfq, setActiveRfq] = useState<QuoteRequest | null>(null);
  const [quotes, setQuotes] = useState<InstallerQuote[]>([]);
  const [activeJob, setActiveJob] = useState<MarketplaceJob | null>(null);
  const [reviews, setReviews] = useState<VerifiedReview[]>([
    {
      id: "rev-seed-1",
      jobId: "job-seed-1",
      businessId: "biz-ka-blr-01",
      reviewerName: "Raghavendra K. (Indiranagar, Bengaluru)",
      rating: 5,
      comment:
        "Installed a 1.2 m × 3.5 m hollow precast ring well + PopUp filter in 4 days. Clean civil finishing and passed BWSSB inspection.",
      createdAt: "2026-09-14",
    },
    {
      id: "rev-seed-2",
      jobId: "job-seed-2",
      businessId: "biz-mh-pune-01",
      reviewerName: "Snehal Deshmukh (Kothrud, Pune)",
      rating: 5,
      comment:
        "Delivered full engineering drawings and helped our society claim the 5% PMC property tax rebate immediately.",
      createdAt: "2026-10-02",
    },
  ]);

  // Review form state (unlocked ONLY when activeJob.status === "done")
  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Business onboarding state (GSTIN / Udyam verification)
  const [obLegalName, setObLegalName] = useState("");
  const [obTradeName, setObTradeName] = useState("");
  const [obGstin, setObGstin] = useState("");
  const [obUdyam, setObUdyam] = useState("");
  const [obState, setObState] = useState(profile.taluka.state);
  const [obDistrict, setObDistrict] = useState(profile.taluka.district);
  const [obRadiusKm, setObRadiusKm] = useState(60);
  const [obServices, setObServices] = useState<BusinessServiceType[]>(["installer"]);
  const [obKscst, setObKscst] = useState(true);
  const [obResult, setObResult] = useState<{ ok: boolean; messages: string[] } | null>(null);

  const design = useMemo(() => {
    return designRwhSystem({
      roofAreaM2: Math.max(15, roofAreaM2),
      pavedOpenAreaM2: 30,
      roofMaterial,
      monthlyRainfallMm: [...profile.monthlyRainfallMm],
      designIntensityMmPerHr: profile.designIntensityMmPerHr,
      occupants: 4,
      demandTier: "non_potable_reuse",
      groundwaterCategory: profile.groundwaterCategory,
      postMonsoonWaterDepthM: profile.postMonsoonWaterDepthM,
      soilGroup: profile.soilGroup,
      jurisdiction: profile.jurisdiction,
      waterTariffInrPerKl: profile.waterTariffInrPerKl,
      dataVersions: profile.datasetVersions,
    });
  }, [roofAreaM2, roofMaterial, profile]);

  const defaultRingWell =
    design.ringWellOptions.find((w) => w.diameterM === 1.2) ?? design.ringWellOptions[0];
  const ringWellLabel = defaultRingWell
    ? `${defaultRingWell.diameterM} m × ${defaultRingWell.designDepthM} m`
    : "1.2 m × 3.0 m";

  const matchedBusinesses = useMemo(
    () =>
      matchLocalBusinesses(
        businesses,
        profile.taluka.state,
        profile.taluka.district,
        profile.taluka.lat,
        profile.taluka.lon,
      ),
    [businesses, profile],
  );

  const toggleSelectBiz = (id: string) => {
    setSelectedBizIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev,
    );
  };

  const handleSubmitRfq = () => {
    const targetIds =
      selectedBizIds.length > 0
        ? selectedBizIds
        : matchedBusinesses.slice(0, 2).map((m) => m.business.id);
    if (targetIds.length === 0) return;

    const rfq: QuoteRequest = {
      id: `RFQ-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
      talukaName: profile.taluka.name,
      districtName: profile.taluka.district,
      stateName: profile.taluka.state,
      roofAreaM2,
      recommendedTankLitres: design.recommendedTankLitres,
      ringWellSpecLabel: ringWellLabel,
      engineCapexMidInr: design.economics.capexMidInr,
      targetBusinessIds: targetIds,
      notes: rfqNotes,
      status: "quoted",
    };

    const targetList = businesses.filter((b) => targetIds.includes(b.id));
    const generatedQuotes = generateIllustrativeQuotesForRfq(rfq, targetList, design);

    setActiveRfq(rfq);
    setQuotes(generatedQuotes);
    void postToVarshaSheet("submit_rfq", rfq as unknown as Record<string, unknown>);
    setTab("quotes");
  };

  const handleAcceptQuote = (quote: InstallerQuote) => {
    setQuotes((prev) =>
      prev.map((q) => ({
        ...q,
        status: q.id === quote.id ? "accepted" : "declined",
      })),
    );
    const nextJob: MarketplaceJob = {
      id: `JOB-${Date.now().toString().slice(-5)}`,
      quoteId: quote.id,
      businessId: quote.businessId,
      businessTradeName: quote.businessTradeName,
      talukaLabel: `${profile.taluka.name}, ${profile.taluka.state}`,
      agreedTotalInr: quote.totalInr,
      status: "requested",
      siteVisitDate: new Date(Date.now() + 2 * 86400 * 1000).toISOString().slice(0, 10),
      events: [
        {
          at: new Date().toISOString().slice(0, 16).replace("T", " "),
          actor: "homeowner",
          type: "status_change",
          message: `Accepted quote ${quote.id} (${formatInr(quote.totalInr)}) — exact site address unlocked for site survey.`,
        },
      ],
    };
    setActiveJob(nextJob);
    setTab("jobs");
  };

  const handleAdvanceJob = () => {
    if (!activeJob) return;
    const idx = JOB_PIPELINE.indexOf(activeJob.status);
    if (idx < 0 || idx >= JOB_PIPELINE.length - 1) return;
    const nextStatus = JOB_PIPELINE[idx + 1];
    if (!nextStatus) return;

    const noteMap: Record<JobStatus, string> = {
      requested: "Job requested",
      surveyed: "Engineer completed site survey; confirmed roof downpipes & 1.5 m ring-well clearance.",
      quoted: "Final post-survey BOQ locked with zero hidden variations.",
      installing: "Precast RCC rings lowered, KSCST PopUp filter mounted, and sump waterproofed.",
      done: "Installation commissioned & tested! Verified customer review unlocked.",
      cancelled: "Cancelled",
    };

    setActiveJob({
      ...activeJob,
      status: nextStatus,
      completedAt: nextStatus === "done" ? new Date().toISOString().slice(0, 10) : undefined,
      events: [
        ...activeJob.events,
        {
          at: new Date().toISOString().slice(0, 16).replace("T", " "),
          actor: "installer",
          type: "status_change",
          message: noteMap[nextStatus],
        },
      ],
    });
  };

  const handleSubmitReview = () => {
    if (!activeJob || activeJob.status !== "done") return;
    const parsed = VerifiedReviewSchema.safeParse({
      id: `rev-${Date.now()}`,
      jobId: activeJob.id,
      businessId: activeJob.businessId,
      reviewerName: reviewerName.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    });
    if (!parsed.success) {
      setReviewError(parsed.error.issues[0]?.message ?? "Please enter your name and a brief review.");
      return;
    }
    setReviewError(null);
    setReviews((prev) => [parsed.data, ...prev]);
    void postToVarshaSheet("post_review", parsed.data as unknown as Record<string, unknown>);
    setReviewerName("");
    setReviewComment("");
  };

  const handleOnboardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: string[] = [];
    if (!obGstin.trim() && !obUdyam.trim()) {
      errs.push("Provide at least one verifiable Indian credential: GSTIN or Udyam MSME ID.");
    }
    if (obGstin.trim()) {
      const g = validateIndianGstin(obGstin);
      if (!g.valid && g.error) errs.push(g.error);
    }
    if (obUdyam.trim()) {
      const u = validateUdyamNumber(obUdyam);
      if (!u.valid && u.error) errs.push(u.error);
    }
    if (obServices.length === 0) {
      errs.push("Select at least one RWH service capability.");
    }
    if (errs.length > 0) {
      setObResult({ ok: false, messages: errs });
      return;
    }

    const parsed = BusinessProfileSchema.safeParse({
      id: `biz-new-${Date.now().toString().slice(-5)}`,
      legalName: obLegalName.trim(),
      tradeName: obTradeName.trim(),
      gstNumber: obGstin.trim() ? obGstin.trim().toUpperCase() : undefined,
      udyamNumber: obUdyam.trim() ? obUdyam.trim().toUpperCase() : undefined,
      verificationStatus: "pending",
      services: obServices,
      minJobInr: 15000,
      serviceArea: {
        label: `${obDistrict}, ${obState} (${obRadiusKm} km)`,
        states: [obState],
        districts: [obDistrict],
        centerLat: profile.taluka.lat,
        centerLon: profile.taluka.lon,
        radiusKm: obRadiusKm,
      },
      catalogue: [],
      completedJobsCount: 0,
      averageRating: 0,
      yearsExperience: 2,
      responseTimeHours: 12,
      kscstTrained: obKscst,
      isIllustrativeDemo: false,
    });

    if (!parsed.success) {
      setObResult({ ok: false, messages: parsed.error.issues.map((i) => i.message) });
      return;
    }

    setBusinesses((prev) => [parsed.data, ...prev]);
    void postToVarshaSheet("onboard_business", parsed.data as unknown as Record<string, unknown>);
    setObResult({
      ok: true,
      messages: [
        `Submitted '${parsed.data.tradeName}' to ${
          isGoogleSheetsConnected() ? "Google Sheets" : "local queue"
        } with status = PENDING VERIFICATION (flip to 'verified' in Google Sheets to publish).`,
      ],
    });
    setObLegalName("");
    setObTradeName("");
    setObGstin("");
    setObUdyam("");
  };

  const minQuoteTotal = quotes.length > 0 ? Math.min(...quotes.map((q) => q.totalInr)) : 0;
  const minQuoteDays = quotes.length > 0 ? Math.min(...quotes.map((q) => q.estDays)) : 0;
  const pendingBusinesses = businesses.filter((b) => b.verificationStatus === "pending");

  return (
    <section aria-label="Verified RWH Installer Marketplace" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Context & Marketplace Sub-Navigation */}
      <div className="card" style={{ padding: "12px 16px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
          <button type="button" onClick={onBackToMap} className="btn btn-outline">
            ← India Map
          </button>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              Verified RWH Marketplace · {profile.taluka.name} ({profile.taluka.state})
            </div>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
              Active Design: {formatIndianNumber(roofAreaM2)} m² roof · {formatIndianNumber(design.recommendedTankLitres)} L sump · Ring Well {ringWellLabel} · Benchmark {formatInr(design.economics.capexMidInr)}
            </div>
          </div>
        </div>

        <div className="seg-group" role="tablist" aria-label="Marketplace sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "directory"}
            onClick={() => setTab("directory")}
            className={`btn ${tab === "directory" ? "btn-primary" : ""}`}
          >
            1. Match Installers ({matchedBusinesses.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "quotes"}
            onClick={() => setTab("quotes")}
            className={`btn ${tab === "quotes" ? "btn-primary" : ""}`}
          >
            2. Compare Quotes ({quotes.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "jobs"}
            onClick={() => setTab("jobs")}
            className={`btn ${tab === "jobs" ? "btn-primary" : ""}`}
          >
            3. Job &amp; Reviews {activeJob ? `(${activeJob.status})` : ""}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "onboard"}
            onClick={() => setTab("onboard")}
            className={`btn ${tab === "onboard" ? "btn-primary" : ""}`}
          >
            4. Business Onboarding
          </button>
        </div>
      </div>

      {/* TAB 1: MATCH VERIFIED INSTALLERS & SEND DPDP-SAFE RFQ */}
      {tab === "directory" && (
        <div className="grid-12">
          <div className="col-span-8" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Featured Consultancy Card: onlysanket.in */}
            <div
              className="card card-pad"
              style={{
                borderColor: "rgba(14, 165, 233, 0.55)",
                background: "linear-gradient(135deg, rgba(14,165,233,0.14), rgba(14,28,48,0.95))",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div style={{ maxWidth: 520 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span className="pill pill-sky">Consultancy</span>
                  <span className="pill pill-emerald">RWH · Hydrogeology · IoT &amp; 3D Twins</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 16 }}>
                  Custom RWH Engineering &amp; Digital Twin Consultancy — onlysanket.in
                </h3>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--muted-fg)", lineHeight: 1.45 }}>
                  Need site-specific rainwater harvesting feasibility studies, campus/society RWH audits, KSCST/IS 15797
                  compliance consulting, or IoT monitoring deployments? Connect directly under the Consultancy section on{" "}
                  <strong style={{ color: "var(--fg)" }}>onlysanket.in</strong>.
                </p>
              </div>
              <a
                href="https://onlysanket.in"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ textDecoration: "none", padding: "9px 14px", whiteSpace: "nowrap" }}
              >
                Visit onlysanket.in (Consultancy) ↗
              </a>
            </div>

            <div className="subcard" style={{ borderColor: "rgba(56,189,248,0.35)", fontSize: 12 }}>
              <strong style={{ color: "#38bdf8" }}>Google Sheets Serverless Database:</strong>{" "}
              Verified installers, RFQs, and reviews sync with your Google Sheet via{" "}
              <span className="mono">infra/google-sheets/Code.gs</span> (currently{" "}
              <strong>{isGoogleSheetsConnected() ? "live Google Sheets" : "local preview mode"}</strong>).
            </div>

            {matchedBusinesses.map(({ business: biz, matchScore, matchReason }) => {
              const selected = selectedBizIds.includes(biz.id);
              return (
                <div
                  key={biz.id}
                  className="card card-pad"
                  style={{
                    borderColor: selected ? "var(--primary)" : "var(--border)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                    <div>
                      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                        <h3 style={{ margin: 0, fontSize: 16 }}>{biz.tradeName}</h3>
                        <span className="pill pill-emerald">✓ GST &amp; Udyam Verified</span>
                        {biz.kscstTrained && <span className="pill pill-sky">KSCST Trained</span>}
                      </div>
                      <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)", marginTop: 3 }}>
                        {biz.legalName} · GSTIN {biz.gstNumber} · {biz.yearsExperience} yrs exp · ★ {biz.averageRating} ({biz.completedJobsCount} jobs)
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span className="pill pill-sky mono">Match {matchScore}/100</span>
                      <div style={{ fontSize: 11, color: "var(--muted-fg)", marginTop: 4 }}>{matchReason}</div>
                    </div>
                  </div>

                  {/* Product Catalogue Preview */}
                  {biz.catalogue.length > 0 && (
                    <div className="grid-2">
                      {biz.catalogue.map((item) => (
                        <div key={item.id} className="subcard" style={{ fontSize: 11 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                            <span>{item.name}</span>
                            <span className="mono" style={{ color: "#38bdf8" }}>
                              {formatInr(item.unitPriceInr)}/{item.unit}
                            </span>
                          </div>
                          <div style={{ color: "var(--muted-fg)", marginTop: 3 }}>{item.specSummary}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, paddingTop: 4 }}>
                    <span className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
                      Min job {formatInr(biz.minJobInr)} · Avg response {biz.responseTimeHours}h
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSelectBiz(biz.id)}
                      className={`btn ${selected ? "btn-primary" : "btn-outline"}`}
                    >
                      {selected ? "✓ Selected for RFQ" : "+ Select for RFQ"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT 4 COLS: DESIGN-TO-RFQ BUILDER */}
          <aside className="card card-pad col-span-4" style={{ display: "flex", flexDirection: "column", gap: 12, height: "fit-content" }}>
            <h2 style={{ margin: 0, fontSize: 15 }}>Design-to-RFQ Builder</h2>
            <div className="subcard" style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 5 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted-fg)" }}>Taluka</span>
                <strong>{profile.taluka.name}, {profile.taluka.state}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted-fg)" }}>Roof Plan Area</span>
                <strong className="mono">{formatIndianNumber(roofAreaM2)} m²</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted-fg)" }}>Sump Capacity</span>
                <strong className="mono">{formatIndianNumber(design.recommendedTankLitres)} L</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted-fg)" }}>Ring Well (KSCST)</span>
                <strong className="mono">{ringWellLabel}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--muted-fg)" }}>SOR Benchmark</span>
                <strong className="mono" style={{ color: "#38bdf8" }}>{formatInr(design.economics.capexMidInr)}</strong>
              </div>
            </div>

            <div>
              <label htmlFor="rfq-notes" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                Site Notes for Selected Installers
              </label>
              <textarea
                id="rfq-notes"
                rows={3}
                value={rfqNotes}
                onChange={(e) => setRfqNotes(e.target.value)}
                className="text-input"
              />
            </div>

            <div className="subcard-accent" style={{ fontSize: 11, color: "var(--muted-fg)", lineHeight: 1.45 }}>
              <strong style={{ color: "var(--emerald)" }}>DPDP Act 2023 Privacy Guardrail:</strong> Your exact street
              address stays private by default. Only taluka, roof area, and BOM specs are shared with your explicitly
              chosen businesses ({selectedBizIds.length || Math.min(2, matchedBusinesses.length)} selected).
            </div>

            <button
              type="button"
              onClick={handleSubmitRfq}
              className="btn btn-primary"
              style={{ padding: "10px 14px", width: "100%" }}
            >
              Request Itemized Quotes ({selectedBizIds.length || Math.min(2, matchedBusinesses.length)} Installers) →
            </button>
            <button type="button" onClick={onOpenCalculator} className="btn btn-outline" style={{ width: "100%" }}>
              Edit Roof / BOM in Calculator
            </button>
          </aside>
        </div>
      )}

      {/* TAB 2: SIDE-BY-SIDE QUOTE COMPARISON */}
      {tab === "quotes" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {quotes.length === 0 || !activeRfq ? (
            <div className="card card-pad" style={{ textAlign: "center" }}>
              <p style={{ color: "var(--muted-fg)", fontSize: 13 }}>
                No quotes requested yet. Select verified installers in Tab 1 to generate side-by-side itemized quotes.
              </p>
              <button type="button" onClick={() => setTab("directory")} className="btn btn-primary">
                ← Match Local Installers
              </button>
            </div>
          ) : (
            <>
              <div className="subcard" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12 }}>
                <span>
                  <strong>{activeRfq.id}</strong> · RLS Policy: Each installer submitted blindly without seeing competitors&apos; pricing.
                </span>
                <span className="mono" style={{ color: "#38bdf8" }}>
                  Megh Map SOR Benchmark: {formatInr(activeRfq.engineCapexMidInr)}
                </span>
              </div>

              <div className="grid-12">
                {quotes.map((q) => {
                  const deltaPct = Math.round(
                    ((q.totalInr - activeRfq.engineCapexMidInr) / Math.max(1, activeRfq.engineCapexMidInr)) * 100,
                  );
                  return (
                    <div
                      key={q.id}
                      className="card card-pad col-span-4"
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 12,
                        borderColor: q.status === "accepted" ? "var(--emerald)" : "var(--border)",
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {q.totalInr === minQuoteTotal && <span className="pill pill-emerald">Lowest Price</span>}
                          {q.estDays === minQuoteDays && <span className="pill pill-sky">Fastest ({q.estDays}d)</span>}
                          {q.warrantyMonths >= 36 && <span className="pill pill-amber">{q.warrantyMonths}m Warranty</span>}
                        </div>

                        <div>
                          <h3 style={{ margin: 0, fontSize: 16 }}>{q.businessTradeName}</h3>
                          <div className="mono" style={{ fontSize: 22, fontWeight: 800, color: "#38bdf8", marginTop: 4 }}>
                            {formatInr(q.totalInr)}
                          </div>
                          <div className="mono" style={{ fontSize: 11, color: deltaPct <= 0 ? "var(--emerald)" : "var(--amber)" }}>
                            {deltaPct <= 0 ? `${deltaPct}% below` : `+${deltaPct}% above`} engine benchmark · Filter: {q.filterBrand}
                          </div>
                        </div>

                        <table className="data-table">
                          <tbody>
                            {q.lineItems.map((li) => (
                              <tr key={li.label}>
                                <td>{li.label}</td>
                                <td className="mono" style={{ textAlign: "right" }}>
                                  {formatInr(li.amountInr)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                          Est. {q.estDays} days · Valid until {q.validUntil}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAcceptQuote(q)}
                          disabled={q.status === "accepted"}
                          className={`btn ${q.status === "accepted" ? "btn-outline" : "btn-primary"}`}
                          style={{ padding: "9px 12px", width: "100%" }}
                        >
                          {q.status === "accepted" ? "✓ Quote Accepted — View Job" : "Accept Quote & Book Survey →"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: JOB TRACKER & VERIFIED CUSTOMER REVIEWS */}
      {tab === "jobs" && (
        <div className="grid-12">
          <div className="card card-pad col-span-7" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>Installation Job Tracker</h2>
            {!activeJob ? (
              <p style={{ color: "var(--muted-fg)", fontSize: 13 }}>
                Accept a quote in Tab 2 to initiate a tracked installation job (`requested → surveyed → quoted → installing → done`).
              </p>
            ) : (
              <>
                <div className="subcard" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
                  <div>
                    <strong>{activeJob.businessTradeName}</strong> ({activeJob.id})
                    <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
                      {activeJob.talukaLabel} · Agreed Total {formatInr(activeJob.agreedTotalInr)}
                    </div>
                  </div>
                  {activeJob.status !== "done" ? (
                    <button type="button" onClick={handleAdvanceJob} className="btn btn-primary">
                      Simulate Next Milestone →
                    </button>
                  ) : (
                    <span className="pill pill-emerald">✓ Commissioned &amp; Completed</span>
                  )}
                </div>

                {/* Milestone Stepper */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {JOB_PIPELINE.map((st, idx) => {
                    const currentIdx = JOB_PIPELINE.indexOf(activeJob.status);
                    const reached = idx <= currentIdx;
                    return (
                      <span key={st} className={`pill ${reached ? "pill-emerald" : "pill-slate"}`}>
                        {idx + 1}. {st.toUpperCase()}
                      </span>
                    );
                  })}
                </div>

                {/* Event Audit Timeline */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {activeJob.events.map((ev, i) => (
                    <div key={i} className="subcard" style={{ fontSize: 12 }}>
                      <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                        {ev.at} · {ev.actor.toUpperCase()}
                      </div>
                      <div style={{ marginTop: 3 }}>{ev.message}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="card card-pad col-span-5" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>Verified Job Reviews</h2>
            <p style={{ margin: 0, fontSize: 11, color: "var(--muted-fg)" }}>
              RLS Rule (`0004_marketplace.sql`): Reviews can ONLY be posted after an installation job reaches{" "}
              <span className="mono">DONE</span>.
            </p>

            {activeJob?.status === "done" ? (
              <div className="subcard-accent" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <strong style={{ fontSize: 12, color: "var(--emerald)" }}>
                  ✓ Review Unlocked for {activeJob.businessTradeName}
                </strong>
                <input
                  type="text"
                  placeholder="Your Name & Locality (e.g. Amit P., Baner)"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="text-input"
                />
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  className="text-input"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {"★".repeat(r)} ({r}/5)
                    </option>
                  ))}
                </select>
                <textarea
                  rows={2}
                  placeholder="Share workmanship, filtration quality, and timeline feedback…"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="text-input"
                />
                {reviewError && <div style={{ fontSize: 11, color: "var(--rose)" }}>{reviewError}</div>}
                <button type="button" onClick={handleSubmitReview} className="btn btn-primary">
                  Post Verified Review
                </button>
              </div>
            ) : (
              <div className="subcard" style={{ fontSize: 11, color: "var(--amber)" }}>
                Advance your active job to <strong>DONE</strong> on the left to unlock the verified review form.
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {reviews.map((rev) => (
                <div key={rev.id} className="subcard" style={{ fontSize: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{rev.reviewerName}</strong>
                    <span style={{ color: "var(--amber)" }}>{"★".repeat(rev.rating)}</span>
                  </div>
                  <p style={{ margin: "4px 0", color: "var(--muted-fg)", lineHeight: 1.4 }}>{rev.comment}</p>
                  <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                    Verified Completed Job · {rev.createdAt}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* TAB 4: BUSINESS ONBOARDING WITH GSTIN / UDYAM VERIFICATION */}
      {tab === "onboard" && (
        <div className="grid-12">
          <form
            onSubmit={handleOnboardSubmit}
            className="card card-pad col-span-7"
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: 16 }}>Register Your RWH Business (GSTIN / Udyam)</h2>
              <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--muted-fg)" }}>
                Format-verified against Indian GSTIN &amp; Udyam MSME rules; queued for admin moderation before appearing publicly.
              </p>
            </div>

            <div className="grid-2">
              <div>
                <label htmlFor="ob-legal" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                  Registered Legal Name
                </label>
                <input
                  id="ob-legal"
                  required
                  value={obLegalName}
                  onChange={(e) => setObLegalName(e.target.value)}
                  placeholder="e.g. Narmada Jal Engineering Pvt Ltd"
                  className="text-input"
                />
              </div>
              <div>
                <label htmlFor="ob-trade" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                  Public Trade Name
                </label>
                <input
                  id="ob-trade"
                  required
                  value={obTradeName}
                  onChange={(e) => setObTradeName(e.target.value)}
                  placeholder="e.g. Narmada RWH Solutions"
                  className="text-input"
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label htmlFor="ob-gst" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                  15-Char GSTIN
                </label>
                <input
                  id="ob-gst"
                  value={obGstin}
                  onChange={(e) => setObGstin(e.target.value)}
                  placeholder="27AABCV1234F1Z5"
                  className="text-input mono"
                />
              </div>
              <div>
                <label htmlFor="ob-udyam" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                  Udyam MSME Registration ID
                </label>
                <input
                  id="ob-udyam"
                  value={obUdyam}
                  onChange={(e) => setObUdyam(e.target.value)}
                  placeholder="UDYAM-MH-26-0041821"
                  className="text-input mono"
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label htmlFor="ob-state" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                  Primary State
                </label>
                <input
                  id="ob-state"
                  required
                  value={obState}
                  onChange={(e) => setObState(e.target.value)}
                  className="text-input"
                />
              </div>
              <div>
                <label htmlFor="ob-dist" style={{ display: "block", fontSize: 12, marginBottom: 4 }}>
                  Base District &amp; Radius ({obRadiusKm} km)
                </label>
                <div style={{ display: "flex", gap: 6 }}>
                  <input
                    id="ob-dist"
                    required
                    value={obDistrict}
                    onChange={(e) => setObDistrict(e.target.value)}
                    className="text-input"
                  />
                  <input
                    type="number"
                    min={10}
                    max={500}
                    value={obRadiusKm}
                    onChange={(e) => setObRadiusKm(Number(e.target.value) || 50)}
                    className="text-input mono"
                    style={{ width: 90 }}
                  />
                </div>
              </div>
            </div>

            <div>
              <div style={{ fontSize: 12, marginBottom: 6 }}>Capabilities</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {SERVICE_OPTIONS.map((opt) => {
                  const active = obServices.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() =>
                        setObServices((prev) =>
                          prev.includes(opt.value)
                            ? prev.filter((x) => x !== opt.value)
                            : [...prev, opt.value],
                        )
                      }
                      className={`btn ${active ? "btn-primary" : "btn-outline"}`}
                      style={{ fontSize: 11 }}
                    >
                      {active ? "✓ " : "+ "}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
              <input
                type="checkbox"
                checked={obKscst}
                onChange={(e) => setObKscst(e.target.checked)}
              />
              Team completed KSCST / IISc / municipal RWH installation training
            </label>

            {obResult && (
              <div
                className="subcard"
                style={{
                  borderColor: obResult.ok ? "var(--emerald)" : "var(--rose)",
                  color: obResult.ok ? "var(--emerald)" : "var(--rose)",
                  fontSize: 12,
                }}
              >
                {obResult.messages.map((m, i) => (
                  <div key={i}>{m}</div>
                ))}
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ padding: "10px 14px" }}>
              Submit for Verification Queue →
            </button>
          </form>

          <aside className="card card-pad col-span-5" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 16 }}>Admin Moderation Queue ({pendingBusinesses.length})</h2>
            <p style={{ margin: 0, fontSize: 12, color: "var(--muted-fg)" }}>
              Newly onboarded businesses stay hidden from public RFQ matching until verified by an administrator.
            </p>
            {pendingBusinesses.length === 0 ? (
              <div className="subcard" style={{ fontSize: 12, color: "var(--muted-fg)" }}>
                Submit the onboarding form on the left (e.g. GSTIN <span className="mono">27AABCV1234F1Z5</span>) to see
                live moderation approval.
              </div>
            ) : (
              pendingBusinesses.map((b) => (
                <div key={b.id} className="subcard" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{b.tradeName}</strong>
                    <span className="pill pill-amber">Pending</span>
                  </div>
                  <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
                    {b.gstNumber ?? b.udyamNumber} · {b.serviceArea.label}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBusinesses((prev) =>
                        prev.map((x) => (x.id === b.id ? { ...x, verificationStatus: "verified" } : x)),
                      )
                    }
                    className="btn btn-primary"
                    style={{ fontSize: 11 }}
                  >
                    Approve Verification (Demo Admin)
                  </button>
                </div>
              ))
            )}
          </aside>
        </div>
      )}
    </section>
  );
}
