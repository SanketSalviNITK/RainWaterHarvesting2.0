# Deploying Megh Map on GitHub Pages + Google Sheets + `onlysanket.in`

## 1. Live GitHub Pages URL
Once `.github/workflows/deploy-pages.yml` finishes running on `main`, **Megh Map** is published statically at:

- **Live App:** `https://sanketsalvinitk.github.io/RainWaterHarvesting2.0/`
- **Public Open Impact JSON:** `https://sanketsalvinitk.github.io/RainWaterHarvesting2.0/data/impact-public.json`

## 2. Connecting Your Google Sheets Database
Follow [`infra/google-sheets/README.md`](../../infra/google-sheets/README.md):
1. Paste [`infra/google-sheets/Code.gs`](../../infra/google-sheets/Code.gs) into your Google Sheet's Apps Script editor and run `setupVarshaSheets()`.
2. Deploy as Web App (`Execute as: Me`, `Who has access: Anyone`).
3. Add `NEXT_PUBLIC_GSHEETS_WEBAPP_URL` under **GitHub Repo → Settings → Secrets and variables → Actions → Variables** and re-run **Deploy Megh Map to GitHub Pages**.

## 3. Linking Megh Map Under the Consultancy Section of `onlysanket.in`
Drop this clean card snippet into the **Consultancy** section of `onlysanket.in` so visitors can launch Megh Map directly (and Megh Map links right back to `https://onlysanket.in` under Consultancy!):

```html
<section class="consultancy-project">
  <h3>Megh Map — India Rainwater Harvesting Platform &amp; 3D Simulator</h3>
  <p>
    Interactive pan-India taluka rainfall cold map (2,253 talukas), BIS IS 15797 &amp; KSCST
    explainable RWH calculator, 3D building digital twin, and verified installer directory.
  </p>
  <a
    href="https://sanketsalvinitk.github.io/RainWaterHarvesting2.0/"
    target="_blank"
    rel="noopener noreferrer"
  >
    Launch Megh Map ↗
  </a>
</section>
```
