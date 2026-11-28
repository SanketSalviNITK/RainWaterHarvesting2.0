# Google Sheets Database Setup (`infra/google-sheets/`)

Varsha uses **Google Sheets + Google Apps Script** as a zero-cost, spreadsheet-editable serverless database compatible with **GitHub Pages** static hosting.

## 5-Minute Setup

1. Create a new Google Sheet named **`Varsha_RWH_Database`**.
2. Open **Extensions → Apps Script**, clear the starter editor, and paste [`Code.gs`](./Code.gs).
3. In the Apps Script toolbar, select **`setupVarshaSheets`** and click **Run** (approve permissions once). This automatically creates 7 structured tabs:
   - `verified_businesses` (flip `verificationStatus` from `pending` → `verified` right inside the sheet!)
   - `rfq_requests`
   - `verified_reviews`
   - `data_requests` (Phase 3+ taluka requests clicked on the India Cold Map)
   - `iot_readings` (ESP32 JSN-SR04T ultrasonic telemetry)
   - `ward_impact` (public endpoint enforces DPDP `installationCount >= 5` k-anonymity)
   - `csr_pledges`
4. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Copy the generated `https://script.google.com/macros/s/.../exec` URL and save it as a GitHub Repository Variable:
   - **GitHub Repo → Settings → Secrets and variables → Actions → Variables → New repository variable**
   - Name: `NEXT_PUBLIC_GSHEETS_WEBAPP_URL`
   - Value: your Apps Script Web App URL
6. Re-run the **Deploy Varsha to GitHub Pages** workflow — Varsha will automatically sync live with your Google Sheet!

> When `NEXT_PUBLIC_GSHEETS_WEBAPP_URL` is not set, Varsha runs cleanly in offline/local mode using bundled sample datasets + browser `localStorage`.
