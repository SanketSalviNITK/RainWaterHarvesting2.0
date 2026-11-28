"use client";

import {
  RAINFALL_COLD_SCALE,
  formatGroundwaterLabel,
  getColdMapColor,
  getGroundwaterTone,
} from "@varsha/design-system";
import { formatIndianNumber, type UiMessages } from "@varsha/i18n";
import {
  STATE_NORMALS_MM,
  computePointZoomBox,
  resolveTalukaProfile,
  searchTalukas,
  slugifyRegion,
  tupleToTalukaRecord,
  type IndiaMapBundle,
  type LiveTalukaProfile,
  type MapAvailabilityFilter,
  type MapZoomPreset,
  type ResolvedTalukaProfile,
} from "@varsha/map-kit";
import { memo, useCallback, useMemo, useRef, useState } from "react";
import { postToVarshaSheet } from "../lib/sheets-db";

interface IndiaColdMapProps {
  bundle: IndiaMapBundle;
  messages: UiMessages;
  lockedIndex: number;
  onLockTaluka: (index: number) => void;
  onDesignRoof: (profile: LiveTalukaProfile) => void;
}

const ZOOM_PRESETS: readonly { id: MapZoomPreset; label: string }[] = [
  { id: "india", label: "All India" },
  { id: "mhka", label: "MH & KA (Live)" },
  { id: "north", label: "North" },
  { id: "west", label: "West" },
  { id: "south", label: "South" },
  { id: "east", label: "East & NE" },
  { id: "pune", label: "Pune" },
  { id: "blr", label: "Bengaluru" },
];

interface CanvasProps {
  bundle: IndiaMapBundle;
  viewBox: readonly [number, number, number, number];
  filter: MapAvailabilityFilter;
  lockedIndex: number;
  liveColors: readonly string[];
  onHoverTaluka: (idx: number | null) => void;
  onHoverState: (stateName: string | null) => void;
  onSelectTaluka: (idx: number) => void;
  onPanZoom: (next: [number, number, number, number]) => void;
}

const IndiaSvgCanvas = memo(function IndiaSvgCanvas({
  bundle,
  viewBox,
  filter,
  lockedIndex,
  liveColors,
  onHoverTaluka,
  onHoverState,
  onSelectTaluka,
  onPanZoom,
}: CanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startVb: [number, number, number, number];
  }>({ active: false, moved: false, startX: 0, startY: 0, startVb: [0, 0, 1100, 1240] });

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startVb: [viewBox[0], viewBox[1], viewBox[2], viewBox[3]],
    };
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    if (!d.active || !svgRef.current) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) d.moved = true;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width) return;
    const scale = d.startVb[2] / rect.width;
    const nx = Math.max(-100, Math.min(1200 - d.startVb[2], d.startVb[0] - dx * scale));
    const ny = Math.max(-100, Math.min(1340 - d.startVb[3], d.startVb[1] - dy * scale));
    onPanZoom([nx, ny, d.startVb[2], d.startVb[3]]);
  };

  const handleMouseUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.18 : 0.85;
    const cx = viewBox[0] + viewBox[2] / 2;
    const cy = viewBox[1] + viewBox[3] / 2;
    const nw = Math.max(85, Math.min(1100, viewBox[2] * factor));
    const nh = nw * (1240 / 1100);
    onPanZoom([
      Math.max(0, Math.min(1100 - nw, cx - nw / 2)),
      Math.max(0, Math.min(1240 - nh, cy - nh / 2)),
      nw,
      nh,
    ]);
  };

  const handleMouseOver = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = e.target as SVGElement;
    const idxAttr = target.getAttribute("data-i");
    if (idxAttr !== null) {
      onHoverState(null);
      onHoverTaluka(Number(idxAttr));
      return;
    }
    const stAttr = target.getAttribute("data-st");
    if (stAttr) {
      onHoverTaluka(null);
      onHoverState(stAttr);
    }
  };

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (dragRef.current.moved) return;
    const target = e.target as SVGElement;
    const idxAttr = target.getAttribute("data-i");
    if (idxAttr !== null) {
      onSelectTaluka(Number(idxAttr));
    }
  };

  const pendingIndices = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i < bundle.t.length; i++) {
      if (bundle.t[i]?.[5] === 0) list.push(i);
    }
    return list;
  }, [bundle]);

  const liveIndices = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i < bundle.t.length; i++) {
      if (bundle.t[i]?.[5] === 1) list.push(i);
    }
    return list;
  }, [bundle]);

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox.map((n) => Math.round(n)).join(" ")}
      style={{ width: "100%", maxHeight: 555 }}
      role="img"
      aria-label="Interactive India Rainfall Cold Map showing 36 states and 2,247 real taluka boundaries"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        dragRef.current.active = false;
        onHoverTaluka(null);
        onHoverState(null);
      }}
      onMouseOver={handleMouseOver}
      onClick={handleClick}
      onWheel={handleWheel}
    >
      {/* Graticules */}
      <g>
        {bundle.latLines.map(([lat, y]) => (
          <g key={`lat-${lat}`}>
            <line
              x1="0"
              x2="1100"
              y1={y}
              y2={y}
              stroke="#1e3a5f"
              strokeOpacity="0.35"
              strokeWidth="0.8"
              strokeDasharray="3 5"
            />
            <text
              x="10"
              y={y - 4}
              fill="#47698f"
              fontSize="12"
              fontFamily="monospace"
              className="map-label"
            >
              {lat}°N
            </text>
          </g>
        ))}
        {bundle.lonLines.map(([lon, x]) => (
          <g key={`lon-${lon}`}>
            <line
              y1="0"
              y2="1240"
              x1={x}
              x2={x}
              stroke="#1e3a5f"
              strokeOpacity="0.35"
              strokeWidth="0.8"
              strokeDasharray="3 5"
            />
            <text
              x={x + 4}
              y="18"
              fill="#47698f"
              fontSize="12"
              fontFamily="monospace"
              className="map-label"
            >
              {lon}°E
            </text>
          </g>
        ))}
      </g>

      {/* Ocean Labels */}
      <g>
        {bundle.seaLabels.map(([txt, x, y]) => (
          <text
            key={txt}
            x={x}
            y={y}
            textAnchor="middle"
            fill="#3b6591"
            fillOpacity="0.55"
            fontSize="16"
            fontWeight="600"
            letterSpacing="5"
            className="map-label"
          >
            {txt}
          </text>
        ))}
      </g>

      {/* India Landmass + All 2,247 Talukas */}
      <g className="india-shadow">
        <g>
          {bundle.s.map(([name, d]) => {
            const isLive = bundle.meta.liveStates.includes(name);
            return (
              <path
                key={`base-${name}`}
                d={d}
                data-st={name}
                fill={isLive ? "#0c2d4d" : "#1c324d"}
                stroke="#5a82ad"
                strokeWidth="0.8"
                className="st-base"
              />
            );
          })}
        </g>

        <g>
          {pendingIndices.map((idx) => {
            const tk = bundle.t[idx];
            if (!tk) return null;
            const cls = [
              "tk-poly",
              "tk-pending",
              idx === lockedIndex ? "selected" : "",
              filter === "avail" ? "tk-dimmed" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <path
                key={`tk-${idx}`}
                d={tk[6]}
                data-i={idx}
                fill="#1c324d"
                fillOpacity="0.92"
                stroke="#345275"
                strokeWidth="0.48"
                className={cls}
              />
            );
          })}
        </g>

        <g>
          {liveIndices.map((idx) => {
            const tk = bundle.t[idx];
            if (!tk) return null;
            const cls = [
              "tk-poly",
              "tk-avail",
              idx === lockedIndex ? "selected" : "",
              filter === "pending" ? "tk-dimmed" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <path
                key={`tk-${idx}`}
                d={tk[6]}
                data-i={idx}
                fill={liveColors[idx] ?? "#38bdf8"}
                fillOpacity="0.94"
                stroke="#082038"
                strokeWidth="0.55"
                className={cls}
              />
            );
          })}
        </g>

        <g>
          {bundle.s.map(([name, d]) => {
            const isLive = bundle.meta.liveStates.includes(name);
            return (
              <path
                key={`out-${name}`}
                d={d}
                fill="none"
                stroke={isLive ? "#38bdf8" : "#7ca0c9"}
                strokeWidth={isLive ? "1.8" : "1.15"}
                className="st-outline"
              />
            );
          })}
        </g>
      </g>

      {/* State Abbreviations */}
      <g>
        {bundle.labels.map(([code, x, y, isLive]) => (
          <text
            key={`lbl-${code}`}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={isLive === 1 ? "15" : "12"}
            fontWeight="700"
            fill={isLive === 1 ? "#f0f9ff" : "#93b4d8"}
            fillOpacity={isLive === 1 ? "0.92" : "0.62"}
            stroke="#040d1a"
            strokeWidth="2.6"
            paintOrder="stroke"
            className="map-label"
          >
            {code}
          </text>
        ))}
      </g>
    </svg>
  );
});

export function IndiaColdMap({
  bundle,
  messages,
  lockedIndex,
  onLockTaluka,
  onDesignRoof,
}: IndiaColdMapProps) {
  const [activeZoom, setActiveZoom] = useState<MapZoomPreset | null>("india");
  const [viewBox, setViewBox] = useState<[number, number, number, number]>([0, 0, 1100, 1240]);
  const [filter, setFilter] = useState<MapAvailabilityFilter>("all");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [hoverState, setHoverState] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState("");
  const [requestNotice, setRequestNotice] = useState<string | null>(null);

  const counts = useMemo(() => {
    let live = 0;
    for (const tk of bundle.t) {
      if (tk[5] === 1) live++;
    }
    return { total: bundle.t.length, live, pending: bundle.t.length - live };
  }, [bundle]);

  const liveColors = useMemo(() => {
    return bundle.t.map((tk, idx) => {
      if (tk[5] === 0) return "#1c324d";
      const rec = tupleToTalukaRecord(tk, idx, bundle.sn);
      const profile = resolveTalukaProfile(rec);
      return profile.status === "available" ? getColdMapColor(profile.annualRainfallMm) : "#38bdf8";
    });
  }, [bundle]);

  const displayedProfile: ResolvedTalukaProfile | null = useMemo(() => {
    const idx = hoverIndex ?? lockedIndex;
    const tuple = bundle.t[idx];
    if (!tuple) return null;
    return resolveTalukaProfile(tupleToTalukaRecord(tuple, idx, bundle.sn));
  }, [bundle, hoverIndex, lockedIndex]);

  const searchMatches = useMemo(
    () => (searchValue.trim().length >= 2 ? searchTalukas(bundle, searchValue, 8) : []),
    [bundle, searchValue],
  );

  const applyPresetZoom = useCallback(
    (preset: MapZoomPreset) => {
      const parts = (bundle.zooms[preset] ?? "0 0 1100 1240").split(" ").map(Number);
      setViewBox([parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 1100, parts[3] ?? 1240]);
      setActiveZoom(preset);
    },
    [bundle],
  );

  const zoomStep = (factor: number) => {
    setActiveZoom(null);
    setViewBox(([x, y, w, h]) => {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const nw = Math.max(85, Math.min(1100, w * factor));
      const nh = nw * (1240 / 1100);
      return [
        Math.max(0, Math.min(1100 - nw, cx - nw / 2)),
        Math.max(0, Math.min(1240 - nh, cy - nh / 2)),
        nw,
        nh,
      ];
    });
  };

  const handlePanZoom = useCallback((next: [number, number, number, number]) => {
    setActiveZoom(null);
    setViewBox(next);
  }, []);

  const handleJump = (idx: number) => {
    const tk = bundle.t[idx];
    if (!tk) return;
    onLockTaluka(idx);
    setHoverIndex(null);
    setHoverState(null);
    setActiveZoom(null);
    setViewBox(computePointZoomBox(tk[7], tk[8]));
    setSearchValue("");
    setRequestNotice(null);
  };

  const stateOnlyFallback =
    hoverState && hoverIndex === null
      ? {
          stateName: hoverState,
          stateNormalMm: STATE_NORMALS_MM[hoverState] ?? 1000,
          slot: `data/samples/${slugifyRegion(hoverState)}/talukas.json`,
        }
      : null;

  const hoverPillText = stateOnlyFallback
    ? `○ NO DATA YET · ${stateOnlyFallback.stateName} (Phase 2+ Queue)`
    : displayedProfile?.status === "available"
      ? `● LIVE · ${displayedProfile.taluka.name} (${displayedProfile.taluka.district}) · ${displayedProfile.annualRainfallMm} mm/yr`
      : displayedProfile
        ? `○ NO DATA YET · ${displayedProfile.taluka.name} (${displayedProfile.taluka.district}, ${displayedProfile.taluka.state})`
        : "Hover any Indian taluka";

  return (
    <section aria-label="India Rainfall Cold Map Workspace" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {/* Sub-header with regional zoom presets */}
      <div className="card" style={{ padding: "10px 14px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ fontSize: 12, color: "var(--muted-fg)" }}>
          <strong style={{ color: "var(--fg)" }}>{formatIndianNumber(counts.total)} real Indian talukas</strong> ·{" "}
          <span style={{ color: "var(--emerald)", fontWeight: 600 }}>
            {formatIndianNumber(counts.live)} Data Available ({bundle.meta.liveStates.length} States)
          </span>{" "}
          ·{" "}
          <span style={{ color: "var(--amber)", fontWeight: 600 }}>
            {formatIndianNumber(counts.pending)} Data Pending (Phase 3+)
          </span>
        </div>
        <div className="seg-group" role="group" aria-label="Map region zoom presets">
          {ZOOM_PRESETS.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => applyPresetZoom(z.id)}
              className={`btn ${activeZoom === z.id ? "btn-primary" : ""}`}
            >
              {z.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 2-column Map + Cited Panel */}
      <div className="grid-12">
        {/* LEFT: COLD MAP */}
        <div className="card col-span-7" style={{ display: "flex", flexDirection: "column" }}>
          <div className="map-toolbar">
            <div style={{ position: "relative", flex: "1 1 220px" }}>
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchMatches[0]) {
                    handleJump(searchMatches[0].index);
                  }
                }}
                placeholder={messages.searchPlaceholder}
                aria-label="Search Indian taluka or PIN code"
                className="text-input"
              />
              {searchMatches.length > 0 && (
                <div
                  role="listbox"
                  style={{
                    position: "absolute",
                    top: "100%",
                    left: 0,
                    right: 0,
                    marginTop: 4,
                    zIndex: 30,
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    overflow: "hidden",
                    boxShadow: "0 14px 30px rgba(0,0,0,0.45)",
                  }}
                >
                  {searchMatches.map((hit) => (
                    <button
                      key={hit.index}
                      type="button"
                      role="option"
                      aria-selected={hit.index === lockedIndex}
                      onClick={() => handleJump(hit.index)}
                      style={{
                        width: "100%",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        border: "none",
                        borderBottom: "1px solid var(--border)",
                        background: "transparent",
                        color: "var(--fg)",
                        fontSize: 12,
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <span>
                        <strong>{hit.name}</strong> ({hit.district}, {hit.state})
                      </span>
                      <span
                        className="mono"
                        style={{
                          fontSize: 11,
                          color: hit.available ? "var(--emerald)" : "var(--amber)",
                        }}
                      >
                        {hit.available ? "● Live" : "○ Pending"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="seg-group" role="group" aria-label="Filter talukas by data availability">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`btn ${filter === "all" ? "btn-primary" : ""}`}
              >
                {messages.filterAll}
              </button>
              <button
                type="button"
                onClick={() => setFilter("avail")}
                className={`btn ${filter === "avail" ? "btn-primary" : ""}`}
              >
                {messages.filterLive} ({counts.live})
              </button>
              <button
                type="button"
                onClick={() => setFilter("pending")}
                className={`btn ${filter === "pending" ? "btn-primary" : ""}`}
              >
                {messages.filterPending} ({formatIndianNumber(counts.pending)})
              </button>
            </div>
          </div>

          <div className="map-stage">
            <div className="map-overlay-pill mono" style={{ top: 10, left: 12 }}>
              {hoverPillText}
            </div>

            <div className="map-zoom-stack">
              <button type="button" className="map-zoom-btn" onClick={() => zoomStep(0.72)} aria-label="Zoom in">
                +
              </button>
              <button type="button" className="map-zoom-btn" onClick={() => zoomStep(1.38)} aria-label="Zoom out">
                −
              </button>
              <button
                type="button"
                className="map-zoom-btn"
                onClick={() => applyPresetZoom("india")}
                aria-label="Reset zoom to All India"
              >
                ⟲
              </button>
            </div>

            <div
              className="map-overlay-pill mono"
              style={{ bottom: 10, left: 12, color: "var(--muted-fg)", borderColor: "var(--border)" }}
            >
              <span style={{ color: "#38bdf8", fontWeight: 700 }}>↑ N</span> · EPSG:3857 Web Mercator · Drag to pan · Scroll to zoom
            </div>
            <div
              className="map-overlay-pill mono"
              style={{ bottom: 10, right: 12, color: "var(--muted-fg)", borderColor: "var(--border)" }}
            >
              SOI-Aligned India Boundary
            </div>

            <IndiaSvgCanvas
              bundle={bundle}
              viewBox={viewBox}
              filter={filter}
              lockedIndex={lockedIndex}
              liveColors={liveColors}
              onHoverTaluka={setHoverIndex}
              onHoverState={setHoverState}
              onSelectTaluka={(idx) => {
                onLockTaluka(idx);
                setRequestNotice(null);
              }}
              onPanZoom={handlePanZoom}
            />
          </div>

          <div className="map-legend">
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <span style={{ color: "var(--muted-fg)", fontWeight: 600 }}>Live Cold Map (mm/yr):</span>
              {RAINFALL_COLD_SCALE.map((stop) => (
                <span key={stop.id} className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <span
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: 2,
                      background: stop.color,
                      border: "1px solid rgba(148,163,184,0.45)",
                      display: "inline-block",
                    }}
                  />
                  {stop.label}
                </span>
              ))}
            </div>
            <span className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--muted-fg)" }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 2,
                  background: "#1c324d",
                  border: "1px solid #64748b",
                  display: "inline-block",
                }}
              />
              Data Pending (Phase 3+)
            </span>
          </div>
        </div>

        {/* RIGHT: CITED INTELLIGENCE OR DATA PENDING PANEL */}
        <aside className="card card-pad col-span-5" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
          {stateOnlyFallback ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span className="pill pill-amber">○ {messages.dataPendingBadge}</span>
                  <span className="pill pill-slate">Pending Ingestion</span>
                </div>
                <h2 style={{ margin: 0, fontSize: 19 }}>{stateOnlyFallback.stateName}</h2>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--muted-fg)" }}>
                  India State / UT · SOI Undivided Boundary
                </p>
              </div>

              <div className="subcard" style={{ borderColor: "rgba(251, 191, 36, 0.35)", background: "rgba(251, 191, 36, 0.08)" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--amber)", marginBottom: 4 }}>
                  Taluka-Level RWH Dataset Not Yet Ingested
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--fg)", lineHeight: 1.45 }}>
                  Survey of India boundary for {stateOnlyFallback.stateName} is active; taluka-level CHIRPS rainfall,
                  CGWB groundwater, and ULB bylaws are queued for Phase 2+.
                </p>
              </div>

              <div className="subcard">
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600 }}>
                  <span>State-Level Reference Only</span>
                  <span className="mono" style={{ color: "#38bdf8" }}>
                    ~{formatIndianNumber(stateOnlyFallback.stateNormalMm)} mm/yr
                  </span>
                </div>
                <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 6 }}>
                  Cite: IMD 1971–2020 State Normal (GODL-India) &amp; MoHUA MBBL 2016
                </div>
              </div>

              <div className="subcard-accent" style={{ borderStyle: "dashed" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#7dd3fc" }}>Future Data Ingestion Slot</div>
                <div className="mono" style={{ fontSize: 11, color: "#38bdf8", marginTop: 4 }}>
                  {stateOnlyFallback.slot}
                </div>
              </div>
            </div>
          ) : displayedProfile?.status === "available" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span className="pill pill-emerald">● {messages.dataAvailableBadge}</span>
                  <span className={`pill pill-${getGroundwaterTone(displayedProfile.groundwaterCategory)}`}>
                    {formatGroundwaterLabel(displayedProfile.groundwaterCategory)}
                  </span>
                </div>
                <h2 style={{ margin: 0, fontSize: 19 }}>{displayedProfile.taluka.name} Taluka</h2>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--muted-fg)" }}>
                  {displayedProfile.taluka.district} District · {displayedProfile.taluka.state} ·{" "}
                  {displayedProfile.taluka.lat}°N, {displayedProfile.taluka.lon}°E
                </p>
              </div>

              <div className="grid-2">
                <div className="subcard">
                  <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.talukaNormalRainfall}</div>
                  <div className="mono" style={{ fontSize: 19, fontWeight: 700, color: "#38bdf8", margin: "3px 0" }}>
                    {formatIndianNumber(displayedProfile.annualRainfallMm)} mm
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                    {displayedProfile.rainfallCitation}
                  </div>
                </div>
                <div className="subcard">
                  <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.roofHarvest100}</div>
                  <div className="mono" style={{ fontSize: 19, fontWeight: 700, margin: "3px 0" }}>
                    {formatIndianNumber(Math.round(100 * displayedProfile.annualRainfallMm * 0.85))} L
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                    ≈ {Math.max(1, Math.round((100 * displayedProfile.annualRainfallMm * 0.85) / 6000))} tankers · Cite: BIS IS 15797
                  </div>
                </div>
                <div className="subcard">
                  <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.aquiferGroundwater}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, margin: "4px 0" }}>
                    {displayedProfile.aquiferLabel}
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                    {displayedProfile.groundwaterCitation}
                  </div>
                </div>
                <div className="subcard">
                  <div style={{ fontSize: 11, color: "var(--muted-fg)" }}>{messages.recommendedMode}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, margin: "4px 0" }}>
                    {displayedProfile.recommendedModeLabel}
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                    Cite: KSCST (AR Shivakumar) &amp; CGWB
                  </div>
                </div>
              </div>

              <div className="subcard">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, marginBottom: 4 }}>
                  <span style={{ fontWeight: 700 }}>{messages.localBylaw}</span>
                  <span className="mono" style={{ fontSize: 11, color: "#38bdf8" }}>
                    {displayedProfile.bylawTag}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--muted-fg)", lineHeight: 1.45 }}>
                  {displayedProfile.bylawSummary}
                </p>
                <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 6 }}>
                  {displayedProfile.bylawCitation}
                </div>
              </div>

              <div className="subcard-accent">
                <div style={{ fontSize: 12, fontWeight: 700, color: "#7dd3fc", marginBottom: 4 }}>
                  {messages.hydrologicalInsight}
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--fg)", lineHeight: 1.45 }}>
                  {displayedProfile.insight}
                </p>
                <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 6 }}>
                  {displayedProfile.rainfallCitation}
                </div>
              </div>
            </div>
          ) : displayedProfile ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <span className="pill pill-amber">○ {messages.dataPendingBadge}</span>
                  <span className="pill pill-slate">Pending Ingestion</span>
                </div>
                <h2 style={{ margin: 0, fontSize: 19 }}>{displayedProfile.taluka.name} Taluka</h2>
                <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--muted-fg)" }}>
                  {displayedProfile.taluka.district} District · {displayedProfile.taluka.state} ·{" "}
                  {displayedProfile.taluka.lat}°N, {displayedProfile.taluka.lon}°E
                </p>
              </div>

              <div className="subcard" style={{ borderColor: "rgba(251, 191, 36, 0.35)", background: "rgba(251, 191, 36, 0.08)" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--amber)", marginBottom: 4 }}>
                  Taluka-Level RWH Dataset Not Yet Ingested
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--fg)", lineHeight: 1.45 }}>
                  Political boundary for {displayedProfile.taluka.name} Taluka is active on the map, while taluka-level
                  rainfall series, CGWB aquifer blocks, and ULB bylaws are queued for Phase 2+. Maharashtra &amp; Karnataka
                  ({counts.live} talukas) are live now.
                </p>
              </div>

              <div className="subcard">
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700, marginBottom: 8 }}>
                  <span>Dataset Readiness Checklist</span>
                  <span className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                    1 / 5 Layers Ready
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
                  {displayedProfile.checklist.map((item) => (
                    <div key={item.label} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <span>{item.label}</span>
                      <span
                        className="mono"
                        style={{
                          fontSize: 11,
                          color: item.ready ? "var(--emerald)" : "var(--amber)",
                        }}
                      >
                        {item.ready ? `✓ ${item.note}` : `○ ${item.note}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="subcard">
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 700 }}>
                  <span>State-Level Reference Only</span>
                  <span className="mono" style={{ color: "#38bdf8" }}>
                    ~{formatIndianNumber(displayedProfile.stateNormalMm)} mm/yr
                  </span>
                </div>
                <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 6 }}>
                  {displayedProfile.stateBaselineCitation}
                </div>
              </div>

              <div className="subcard-accent" style={{ borderStyle: "dashed", borderColor: "rgba(56,189,248,0.35)" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#7dd3fc" }}>Future Data Ingestion Slot</div>
                <div className="mono" style={{ fontSize: 11, color: "#38bdf8", marginTop: 4, wordBreak: "break-all" }}>
                  {displayedProfile.futureDataSlot}
                </div>
              </div>
            </div>
          ) : null}

          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              fontSize: 12,
            }}
          >
            <span style={{ color: "var(--muted-fg)" }}>
              {requestNotice ?? "Click any taluka to lock selection"}
            </span>
            {displayedProfile?.status === "available" ? (
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: "8px 14px" }}
                onClick={() => onDesignRoof(displayedProfile)}
              >
                {messages.designRoofCta}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-amber"
                style={{ padding: "8px 14px" }}
                onClick={() => {
                  const targetName =
                    displayedProfile?.taluka.name ?? stateOnlyFallback?.stateName ?? "region";
                  void postToVarshaSheet("request_data", {
                    talukaName: displayedProfile?.taluka.name ?? "",
                    districtName: displayedProfile?.taluka.district ?? "",
                    stateName: displayedProfile?.taluka.state ?? stateOnlyFallback?.stateName ?? "",
                    futureDataSlot:
                      displayedProfile?.status === "pending"
                        ? displayedProfile.futureDataSlot
                        : stateOnlyFallback?.slot ?? "",
                  });
                  setRequestNotice(`✓ Logged data request for ${targetName} (Google Sheets queue)`);
                }}
              >
                + {messages.requestDataCta}
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
