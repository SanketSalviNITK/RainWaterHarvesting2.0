# Megh Map — Promotional Video Assets

This folder holds the locally rendered 1080p promotional video for **Megh Map (India Rainwater Harvesting 2.0)** featuring **Ananya**, a photorealistic Indian studio presenter in Picture-in-Picture (PiP) mode with 30 fps audio-driven lip movement, natural eye blinking, subtle speaking head motion, a live audio-reactive voice waveform, expressive Indian-English female neural narration (`en-IN-NeerjaExpressiveNeural`), and a soft monsoon rain ambient soundbed.

> **Note:** Large binary `.mp4` outputs (`assets/promo/*.mp4`) are gitignored so the repository and GitHub Pages builds remain fast and lightweight. The local master render lives at `assets/promo/megh-map-promo.mp4`.

## Master Specification

- **File:** `assets/promo/megh-map-promo.mp4`
- **Resolution & Frame Rate:** `1920 × 1080` (1080p Full HD), `30 fps`, H.264 (`yuv420p`, `+faststart`)
- **Presenter PiP:** Ananya (`ANANYA · LIVE`, `Consultancy · onlysanket.in`) — 5 pixel-locked studio expression frames blended smoothly at 30 fps via speech envelope + spectral viseme analysis + independent blinking + micro head motion
- **Audio:** AAC Stereo, `48 kHz`, `192 kbps` (`en-IN-NeerjaExpressiveNeural` + soft monsoon rain bed)
- **Total Duration:** `02:57` (`177.13 s`)

## Chapter Breakdown

| Timestamp | Chapter | Focus |
|---|---|---|
| `00:00` | **00 · Hook** | Ananya introduces Megh Map — turning every Indian rooftop into a living reservoir |
| `00:17` | **01 · The Problem** | India's monsoon paradox — 4,000+ BCM rain, ~85% unharvested roof runoff, over-exploited aquifers (IMD, CGWB, CPHEEO) |
| `00:40` | **02 · Need for a Scientific Solution** | Microclimate variance (Paud 2,780 mm vs. Baramati 480 mm in Pune district), unsafe borewell recharge, opaque pricing & local bylaws |
| `01:08` | **03 · The Solution (Cold Map)** | Pan-India top-down rainfall cold map across 2,253 real talukas (1,102 live across 6 states, SOI-aligned boundaries) |
| `01:36` | **04 · Design & 3D Digital Twin** | Interactive Three.js 3D building + aquifer cutaway, 2D overflow schematic, BIS IS 15797 & KSCST ring-well sizing engine |
| `02:04` | **05 · End-to-End Workflow** | 5-step pipeline: Cold Map → 3D Roof Twin → Cited BOM → DPDP-Safe Marketplace & Blind Quotes → ESP32 IoT & Impact API |
| `02:32` | **06 · Call to Action** | Live GitHub Pages demo (`sanketsalvinitk.github.io/RainWaterHarvesting2.0`) & Engineering Consultancy (`onlysanket.in`) |
