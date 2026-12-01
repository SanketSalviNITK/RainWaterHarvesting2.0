# Megh Map — Promotional Video Assets

This folder holds two locally rendered **1080p Full HD (`1920 × 1080`, `30 fps`, H.264 + AAC 48 kHz Stereo)** promotional video editions for **Megh Map (India Rainwater Harvesting 2.0)** plus the reusable rigged 3D Ananya `.glb` avatar:

1. **3D Rigged Ananya Edition — `assets/promo/megh-map-promo-ananya.mp4`** (`02:57`, ~`43.4 MB`)
   - Fully rigged 3D character (`assets/promo/ananya_rigged.glb` — 54-bone skeleton + 73 ARKit & 15 Oculus viseme blendshapes, customized in Blender 5.1 & rendered in 2× supersampled Three.js WebGL at 30 fps).
   - True 3D conversational head nods & tilts, torso breathing, interactive eye glances toward the Megh Map slides, natural eye blinks, eyebrow emphasis, and phoneme-driven 14-viseme lip-sync synced to `en-IN-NeerjaExpressiveNeural` + live cyan/emerald waveform + soft monsoon rain bed.
2. **Dr. Sanket Salvi Studio Edition — `assets/promo/megh-map-promo-sanket.mp4`** (`03:05`, ~`47.1 MB`)
   - Real studio presenter footage (`STUDIO · EXPLAINER`, cropped cleanly around presenter & Shure SM7B mic) with seamless non-phone talking loop, speech-gated pacing, and live audio-reactive waveform.
   - First-person narration cloned via **OpenVoice V2 ONNX** (`Hinotsuba/OpenVoice-ONNX-v2`, MIT) directly from Dr. Sanket's uploaded studio voice sample + broadcast EQ polish & soft monsoon rain bed.

> **Note:** Large binary `.mp4` and `.glb` assets (`assets/promo/*.mp4`, `assets/promo/*.glb`) are gitignored so the repository and GitHub Pages builds remain fast and lightweight. All local master files live side by side in `assets/promo/`.

## Chapter Breakdown

| Chapter | 3D Rigged Ananya Edition (`02:57`) | Dr. Sanket Studio Edition (`03:05`) | Focus |
|---|---|---|---|
| **00 · Hook** | `00:00` | `00:00` | Megh Map intro — turning every Indian rooftop into a living reservoir |
| **01 · The Problem** | `00:17` | `00:17` | India's monsoon paradox — 4,000+ BCM rain, ~85% unharvested roof runoff, over-exploited aquifers |
| **02 · Need for a Solution** | `00:40` | `00:43` | Pune's 5.8× microclimate gap (Paud 2,780 mm vs. Baramati 480 mm), unsafe borewell recharge & bylaws |
| **03 · The Solution** | `01:08` | `01:11` | Pan-India top-down rainfall cold map across 2,253 real talukas (1,102 live across 6 states) |
| **04 · Design & 3D Twin** | `01:36` | `01:41` | Three.js 3D cutaway, 2D overflow schematic, BIS IS 15797 & KSCST ring-well sizing engine |
| **05 · End-to-End Workflow** | `02:04` | `02:11` | 5-step pipeline: Cold Map → 3D Twin → Cited BOM → DPDP Marketplace → ESP32 IoT & Impact |
| **06 · Call to Action** | `02:32` | `02:41` | Live GitHub Pages demo (`sanketsalvinitk.github.io/RainWaterHarvesting2.0`) & `onlysanket.in` |
