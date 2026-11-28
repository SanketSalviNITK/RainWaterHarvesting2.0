"use client";

import type { RoofMaterial } from "@varsha/data-contracts";
import { LOCALES, getMessages, type Locale } from "@varsha/i18n";
import {
  resolveTalukaProfile,
  tupleToTalukaRecord,
  type IndiaMapBundle,
  type LiveTalukaProfile,
} from "@varsha/map-kit";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DigitalTwin3D } from "./DigitalTwin3D";
import { IndiaColdMap } from "./IndiaColdMap";
import { MarketplaceHub } from "./MarketplaceHub";
import { RwhCalculator } from "./RwhCalculator";
import { StepwellLoader } from "./StepwellLoader";

export function VarshaApp() {
  const [locale, setLocale] = useState<Locale>("en");
  const [view, setView] = useState<"map" | "calculator" | "twin3d" | "marketplace">("map");
  const [showLoader, setShowLoader] = useState(true);
  const [bundle, setBundle] = useState<IndiaMapBundle | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lockedIndex, setLockedIndex] = useState<number>(0);
  const [selectedLiveProfile, setSelectedLiveProfile] = useState<LiveTalukaProfile | null>(null);
  const [sharedRoofAreaM2, setSharedRoofAreaM2] = useState<number>(120);
  const [sharedRoofMaterial, setSharedRoofMaterial] = useState<RoofMaterial>("flat_rcc");

  const messages = useMemo(() => getMessages(locale), [locale]);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/india-talukas-mercator.json")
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
    <>
      <StepwellLoader visible={showLoader} onDismiss={handleDismissLoader} messages={messages} />

      <div className="varsha-shell">
        <header className="varsha-header no-print">
          <div className="brand-row">
            <div className="brand-mark" aria-hidden="true">
              व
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
            </nav>

            <div className="seg-group" role="group" aria-label="Language switcher">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLocale(loc.code)}
                  className={`btn ${locale === loc.code ? "btn-primary" : ""}`}
                >
                  {loc.nativeLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowLoader(true)}
              className="btn btn-outline"
            >
              ↻ {messages.replayLoader}
            </button>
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
          ) : null}
        </main>
      </div>
    </>
  );
}
