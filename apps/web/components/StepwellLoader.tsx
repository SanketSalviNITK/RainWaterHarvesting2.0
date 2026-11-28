"use client";

import type { UiMessages } from "@varsha/i18n";
import { LOADER_MONSOON_FACTS } from "@varsha/map-kit";
import { useEffect, useState } from "react";

interface StepwellLoaderProps {
  visible: boolean;
  onDismiss: () => void;
  messages: UiMessages;
}

export function StepwellLoader({ visible, onDismiss, messages }: StepwellLoaderProps) {
  const [progress, setProgress] = useState(18);
  const [stageText, setStageText] = useState("Loading Survey of India boundary (EPSG:3857)…");
  const [factIndex, setFactIndex] = useState(0);

  useEffect(() => {
    if (!visible) return;
    setProgress(18);
    setStageText("Loading Survey of India boundary (EPSG:3857)…");
    setFactIndex((prev) => (prev + 1) % LOADER_MONSOON_FACTS.length);

    const t1 = window.setTimeout(() => {
      setProgress(66);
      setStageText("Mapping all 2,247 Indian talukas (477 live · 1,770 Phase 2+ queued)…");
    }, 550);

    const t2 = window.setTimeout(() => {
      setProgress(100);
      setStageText("Ready · Hover any taluka across India");
    }, 1250);

    const t3 = window.setTimeout(() => {
      onDismiss();
    }, 1850);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [visible, onDismiss]);

  if (!visible) return null;

  const fact = LOADER_MONSOON_FACTS[factIndex] ?? LOADER_MONSOON_FACTS[0];

  return (
    <div
      className="loader-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Loading Megh Map — India Rainfall Cold Map"
    >
      <div
        style={{
          maxWidth: 440,
          width: "100%",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div style={{ width: 140, height: 140 }}>
          <svg viewBox="0 0 140 140" width="140" height="140" aria-hidden="true">
            <defs>
              <clipPath id="varsha-bowl-clip">
                <circle cx="70" cy="76" r="46" />
              </clipPath>
              <linearGradient id="varsha-cold-water" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#172554" />
              </linearGradient>
            </defs>
            <circle
              cx="70"
              cy="76"
              r="50"
              fill="none"
              stroke="var(--border)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
            />
            <circle cx="70" cy="76" r="46" fill="var(--card)" stroke="var(--border)" strokeWidth="1.5" />
            <g clipPath="url(#varsha-bowl-clip)">
              <g className="anim-fill">
                <path
                  d="M18 68 Q44 60 70 68 T122 68 L122 130 L18 130 Z"
                  fill="url(#varsha-cold-water)"
                  opacity="0.92"
                />
                <path
                  d="M36 96 L104 96 M44 106 L96 106 M52 116 L88 116"
                  stroke="#e0f2fe"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />
              </g>
              <circle cx="70" cy="74" r="4" fill="none" stroke="#bae6fd" className="anim-ripple-1" />
              <circle cx="70" cy="74" r="4" fill="none" stroke="#7dd3fc" className="anim-ripple-2" />
            </g>
            <g className="anim-drop">
              <path
                d="M70 18 C70 18 62 29 62 34 C62 38.5 65.6 42 70 42 C74.4 42 78 38.5 78 34 C78 29 70 18 70 18 Z"
                fill="#38bdf8"
              />
            </g>
            <text x="70" y="84" textAnchor="middle" fontSize="22" fontWeight="800" fill="#f0f9ff">
              M
            </text>
          </svg>
        </div>

        <div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>
            {messages.brandName} · {messages.navMap}
          </div>
          <div className="mono" style={{ fontSize: 12, color: "var(--muted-fg)", marginTop: 4 }}>
            {stageText}
          </div>
        </div>

        <div
          style={{
            width: "100%",
            height: 6,
            borderRadius: 999,
            background: "var(--card)",
            border: "1px solid var(--border)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "var(--primary)",
              transition: "width 320ms ease",
            }}
          />
        </div>

        {fact && (
          <div className="subcard" style={{ width: "100%", textAlign: "left" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#38bdf8", marginBottom: 4 }}>
              {messages.monsoonFact}
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "var(--fg)", lineHeight: 1.45 }}>
              {fact.text}
            </p>
            <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)", marginTop: 6 }}>
              {fact.citation}
            </div>
          </div>
        )}

        <button type="button" onClick={onDismiss} className="btn btn-outline">
          {messages.skipLoader}
        </button>
      </div>
    </div>
  );
}
