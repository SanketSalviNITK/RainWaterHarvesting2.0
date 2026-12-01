"use client";

import type { RoofMaterial } from "@varsha/data-contracts";
import { LOCALES, getLocaleMeta, getMessages, type Locale } from "@varsha/i18n";
import {
  resolveTalukaProfile,
  tupleToTalukaRecord,
  type IndiaMapBundle,
  type LiveTalukaProfile,
} from "@varsha/map-kit";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DigitalTwin3D } from "./DigitalTwin3D";
import { EcosystemHub } from "./EcosystemHub";
import { IndiaColdMap } from "./IndiaColdMap";
import { MarketplaceHub } from "./MarketplaceHub";
import { RwhCalculator } from "./RwhCalculator";
import { StepwellLoader } from "./StepwellLoader";
import { loadLocaleDictionary, observeAndTranslateDom } from "../lib/page-translator";
import { isGoogleSheetsConnected, withBasePath } from "../lib/sheets-db";

export function VarshaApp() {
  const [locale, setLocale] = useState<Locale>("en");
  const [translating, setTranslating] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [view, setView] = useState<"map" | "calculator" | "twin3d" | "marketplace" | "ecosystem">(
    "map",
  );
  const [showLoader, setShowLoader] = useState(true);
  const [bundle, setBundle] = useState<IndiaMapBundle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lockedIndex, setLockedIndex] = useState<number>(0);
  const [selectedLiveProfile, setSelectedLiveProfile] = useState<LiveTalukaProfile | null>(null);
  const [sharedRoofAreaM2, setSharedRoofAreaM2] = useState<number>(120);
  const [sharedRoofMaterial, setSharedRoofMaterial] = useState<RoofMaterial>("flat_rcc");

  const messages = useMemo(() => getMessages(locale), [locale]);
  const localeMeta = useMemo(() => getLocaleMeta(locale), [locale]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (
      tabParam === "map" ||
      tabParam === "calculator" ||
      tabParam === "twin3d" ||
      tabParam === "marketplace" ||
      tabParam === "ecosystem"
    ) {
      setView(tabParam);
    }
    if (params.get("noloader") === "1") {
      setShowLoader(false);
    }
    const langParam = params.get("lang");
    if (langParam && LOCALES.some((l) => l.code === langParam)) {
      setLocale(langParam as Locale);
    } else {
      try {
        const saved = window.localStorage.getItem("meghmap_locale");
        if (saved && LOCALES.some((l) => l.code === saved)) {
          setLocale(saved as Locale);
        }
      } catch {
        // Ignore storage errors in private browsing
      }
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("meghmap_locale", locale);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = locale;
    document.documentElement.dir = localeMeta.dir;

    let cancelled = false;
    let disconnect: (() => void) | null = null;

    if (locale === "en") {
      setTranslating(false);
      if (rootRef.current) {
        disconnect = observeAndTranslateDom(rootRef.current, null);
      }
      return () => {
        if (disconnect) disconnect();
      };
    }

    setTranslating(true);
    void loadLocaleDictionary(locale).then((dict) => {
      if (cancelled) return;
      setTranslating(false);
      if (rootRef.current) {
        disconnect = observeAndTranslateDom(rootRef.current, dict);
      }
    });

    return () => {
      cancelled = true;
      if (disconnect) disconnect();
    };
  }, [locale, localeMeta.dir]);

  useEffect(() => {
    let cancelled = false;
    fetch(withBasePath("/data/india-talukas-mercator.json"))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<IndiaMapBundle>;
      })
      .then((data) => {
        if (cancelled) return;
        setBundle(data);
        const blrIdx = data.t.findIndex(
          (tk) => tk[0] === "Bangalore" && tk[1] === "Bangalore Urban",
        );
        const startIdx = blrIdx >= 0 ? blrIdx : 0;
        setLockedIndex(startIdx);
        const tuple = data.t[startIdx];
        if (tuple) {
          const prof = resolveTalukaProfile(tupleToTalukaRecord(tuple, startIdx, data.sn));
          if (prof.status === "available") setSelectedLiveProfile(prof);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load India taluka map dataset",
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDismissLoader = useCallback(() => {
    setShowLoader(false);
  }, []);

  const handleDesignRoof = useCallback((profile: LiveTalukaProfile) => {
    setSelectedLiveProfile(profile);
    setView("calculator");
  }, []);

  return (
    <div ref={rootRef} dir={localeMeta.dir} lang={locale}>
      <StepwellLoader visible={showLoader} onDismiss={handleDismissLoader} messages={messages} />

      <div className="varsha-shell">
        <header className="varsha-header no-print">
          <div className="brand-row">
            <div className="brand-mark" aria-hidden="true">
              M
            </div>
            <div>
              <h1 className="brand-title">{messages.brandName}</h1>
              <p className="brand-sub">{messages.brandTagline}</p>
            </div>
          </div>

          <div className="header-controls">
            <nav className="seg-group" aria-label="Primary navigation">
              <button
                type="button"
                onClick={() => setView("map")}
                className={`btn ${view === "map" ? "btn-primary" : ""}`}
              >
                {messages.navMap}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedLiveProfile) setView("calculator");
                }}
                disabled={!selectedLiveProfile}
                className={`btn ${view === "calculator" ? "btn-primary" : ""}`}
              >
                {messages.navCalculator}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedLiveProfile) setView("twin3d");
                }}
                disabled={!selectedLiveProfile}
                className={`btn ${view === "twin3d" ? "btn-primary" : ""}`}
              >
                {messages.navTwin3d}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedLiveProfile) setView("marketplace");
                }}
                disabled={!selectedLiveProfile}
                className={`btn ${view === "marketplace" ? "btn-primary" : ""}`}
              >
                {messages.navMarketplace}
              </button>
              <button
                type="button"
                onClick={() => setView("ecosystem")}
                className={`btn ${view === "ecosystem" ? "btn-primary" : ""}`}
              >
                {messages.navEcosystem}
              </button>
            </nav>

            {/* All-India Language Dropdown (English + all 22 Eighth-Schedule Indian Languages) */}
            <label
              data-no-translate="true"
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <span style={{ fontSize: 12, color: "var(--muted-fg)" }} aria-hidden="true">
                {translating ? "⏳" : "🌐"}
              </span>
              <select
                data-no-translate="true"
                aria-label="Select Indian language (English + 22 Eighth-Schedule languages)"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="text-input"
                style={{ width: "auto", minWidth: 155, padding: "5px 8px", fontSize: 12 }}
              >
                {LOCALES.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    {loc.nativeLabel} {loc.code !== "en" ? `(${loc.label})` : ""}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setShowLoader(true)}
              className="btn btn-outline"
            >
              ↻ {messages.replayLoader}
            </button>

            <a
              href="https://onlysanket.in"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
              style={{ textDecoration: "none", color: "#38bdf8", borderColor: "rgba(56,189,248,0.4)" }}
            >
              Consultancy · onlysanket.in ↗
            </a>
          </div>
        </header>

        <main id="main-content">
          {loadError ? (
            <div className="card card-pad" role="alert">
              <strong>Could not load India map dataset:</strong> {loadError}
            </div>
          ) : !bundle ? (
            <div className="card card-pad mono" style={{ fontSize: 12, color: "var(--muted-fg)" }}>
              Loading 36 SOI-aligned Indian states and 2,253 taluka boundaries…
            </div>
          ) : view === "map" ? (
            <IndiaColdMap
              bundle={bundle}
              messages={messages}
              lockedIndex={lockedIndex}
              onLockTaluka={setLockedIndex}
              onDesignRoof={handleDesignRoof}
            />
          ) : view === "calculator" && selectedLiveProfile ? (
            <RwhCalculator
              profile={selectedLiveProfile}
              locale={locale}
              messages={messages}
              initialRoofAreaM2={sharedRoofAreaM2}
              roofMaterial={sharedRoofMaterial}
              onChangeRoofMaterial={setSharedRoofMaterial}
              onOpenTwin3d={() => setView("twin3d")}
              onOpenMarketplace={() => setView("marketplace")}
              onBackToMap={() => setView("map")}
            />
          ) : view === "twin3d" && selectedLiveProfile ? (
            <DigitalTwin3D
              profile={selectedLiveProfile}
              roofMaterial={sharedRoofMaterial}
              onSyncRoofAreaM2={setSharedRoofAreaM2}
              onOpenCalculator={() => setView("calculator")}
              onBackToMap={() => setView("map")}
            />
          ) : view === "marketplace" && selectedLiveProfile ? (
            <MarketplaceHub
              profile={selectedLiveProfile}
              roofAreaM2={sharedRoofAreaM2}
              roofMaterial={sharedRoofMaterial}
              onBackToMap={() => setView("map")}
              onOpenCalculator={() => setView("calculator")}
            />
          ) : view === "ecosystem" ? (
            <EcosystemHub onBackToMap={() => setView("map")} />
          ) : null}
        </main>

        <footer
          className="card no-print"
          style={{
            padding: "12px 16px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            fontSize: 12,
            color: "var(--muted-fg)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <span>
              <strong style={{ color: "var(--fg)" }}>Consultancy:</strong>{" "}
              <a
                href="https://onlysanket.in"
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontWeight: 700, textDecoration: "underline" }}
              >
                onlysanket.in ↗
              </a>{" "}
              (RWH Engineering, Hydrological Advisory &amp; 3D Digital Twins)
            </span>
          </div>
          <div className="mono" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, fontSize: 11 }}>
            <span className={`pill ${isGoogleSheetsConnected() ? "pill-emerald" : "pill-sky"}`}>
              DB: {isGoogleSheetsConnected() ? "Google Sheets Connected" : "Google Sheets Ready (Local Mode)"}
            </span>
            <a
              href="https://github.com/SanketSalviNITK/RainWaterHarvesting2.0"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub Pages Source ↗
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
