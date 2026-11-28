/**
 * =============================================================================
 * Megh Map (RainWaterHarvesting2.0) — Google Sheets Database Backend (Apps Script)
 * =============================================================================
 * Zero-cost serverless database for GitHub Pages static deployment.
 *
 * Setup (5 minutes):
 * 1. Create a new Google Sheet named "MeghMap_RWH_Database".
 * 2. Open Extensions -> Apps Script, delete default code, and paste this file.
 * 3. Run `setupVarshaSheets()` once to auto-create all 7 database tabs + headers.
 * 4. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 5. Copy the Web App URL into GitHub Repo Settings -> Secrets & variables ->
 *    Actions -> Variables -> `NEXT_PUBLIC_GSHEETS_WEBAPP_URL`.
 */

const SHEET_SCHEMAS = {
  verified_businesses: [
    "id",
    "legalName",
    "tradeName",
    "gstNumber",
    "udyamNumber",
    "verificationStatus",
    "servicesJson",
    "minJobInr",
    "state",
    "district",
    "centerLat",
    "centerLon",
    "radiusKm",
    "kscstTrained",
    "createdAt",
  ],
  rfq_requests: [
    "id",
    "createdAt",
    "talukaName",
    "districtName",
    "stateName",
    "roofAreaM2",
    "recommendedTankLitres",
    "ringWellSpecLabel",
    "engineCapexMidInr",
    "targetBusinessIdsJson",
    "notes",
    "status",
  ],
  verified_reviews: [
    "id",
    "jobId",
    "businessId",
    "reviewerName",
    "rating",
    "comment",
    "createdAt",
  ],
  data_requests: ["id", "createdAt", "talukaName", "districtName", "stateName", "futureDataSlot"],
  iot_readings: [
    "recordedAt",
    "deviceUid",
    "sensorModel",
    "distanceCm",
    "tankHeightCm",
    "sensorOffsetCm",
    "tankCapacityLitres",
    "fillPct",
    "volumeLitres",
    "batteryMv",
    "rssiDbm",
    "alertStatus",
  ],
  ward_impact: [
    "geoLevel",
    "geoCode",
    "label",
    "stateName",
    "periodMonth",
    "installationCount",
    "compliantPct",
    "estLitresSaved",
    "estCo2KgSaved",
    "groundwaterStage",
  ],
  csr_pledges: ["id", "createdAt", "projectId", "amountInr", "donorNote"],
};

const K_ANONYMITY_MIN = 5;

function setupVarshaSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(SHEET_SCHEMAS).forEach(function (name) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(SHEET_SCHEMAS[name]);
      sheet.setFrozenRows(1);
    }
  });
}

function readSheetObjects(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  return rows.slice(1).map(function (row) {
    const obj = {};
    headers.forEach(function (h, i) {
      obj[String(h)] = row[i];
    });
    return obj;
  });
}

function jsonOut(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/**
 * GET ?resource=businesses | reviews | impact | health
 */
function doGet(e) {
  const resource = (e && e.parameter && e.parameter.resource) || "health";

  if (resource === "businesses") {
    const rows = readSheetObjects("verified_businesses").filter(function (r) {
      return String(r.verificationStatus).toLowerCase() === "verified";
    });
    return jsonOut({ ok: true, source: "google_sheets", rows: rows });
  }

  if (resource === "reviews") {
    return jsonOut({ ok: true, source: "google_sheets", rows: readSheetObjects("verified_reviews") });
  }

  if (resource === "impact") {
    // Enforce DPDP Act 2023 k-anonymity (>= 5 installations) before returning public aggregates
    const rows = readSheetObjects("ward_impact").filter(function (r) {
      return Number(r.installationCount) >= K_ANONYMITY_MIN;
    });
    return jsonOut({ ok: true, source: "google_sheets", kAnonymityMin: K_ANONYMITY_MIN, rows: rows });
  }

  return jsonOut({
    ok: true,
    service: "Megh Map Google Sheets Backend",
    consultancy: "https://onlysanket.in",
    sheets: Object.keys(SHEET_SCHEMAS),
  });
}

/**
 * POST JSON body: { action: "submit_rfq" | "onboard_business" | "post_review" | "request_data" | "iot_ingest" | "csr_pledge", payload: {...} }
 */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const action = body.action;
    const p = body.payload || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const now = new Date().toISOString();

    if (action === "submit_rfq") {
      const sheet = ss.getSheetByName("rfq_requests");
      if (!sheet) return jsonOut({ ok: false, error: "Run setupVarshaSheets() first" });
      sheet.appendRow([
        p.id || "RFQ-" + Date.now(),
        p.createdAt || now,
        p.talukaName || "",
        p.districtName || "",
        p.stateName || "",
        Number(p.roofAreaM2) || 0,
        Number(p.recommendedTankLitres) || 0,
        p.ringWellSpecLabel || "",
        Number(p.engineCapexMidInr) || 0,
        JSON.stringify(p.targetBusinessIds || []),
        p.notes || "",
        "open",
      ]);
      return jsonOut({ ok: true, storedIn: "rfq_requests" });
    }

    if (action === "onboard_business") {
      const sheet = ss.getSheetByName("verified_businesses");
      if (!sheet) return jsonOut({ ok: false, error: "Run setupVarshaSheets() first" });
      sheet.appendRow([
        p.id || "BIZ-" + Date.now(),
        p.legalName || "",
        p.tradeName || "",
        p.gstNumber || "",
        p.udyamNumber || "",
        "pending", // Admin flips to 'verified' inside Google Sheet
        JSON.stringify(p.services || ["installer"]),
        Number(p.minJobInr) || 15000,
        (p.serviceArea && p.serviceArea.states && p.serviceArea.states[0]) || "",
        (p.serviceArea && p.serviceArea.districts && p.serviceArea.districts[0]) || "",
        (p.serviceArea && p.serviceArea.centerLat) || 0,
        (p.serviceArea && p.serviceArea.centerLon) || 0,
        (p.serviceArea && p.serviceArea.radiusKm) || 50,
        Boolean(p.kscstTrained),
        now,
      ]);
      return jsonOut({ ok: true, storedIn: "verified_businesses", status: "pending" });
    }

    if (action === "post_review") {
      const sheet = ss.getSheetByName("verified_reviews");
      if (!sheet) return jsonOut({ ok: false, error: "Run setupVarshaSheets() first" });
      sheet.appendRow([
        p.id || "REV-" + Date.now(),
        p.jobId || "",
        p.businessId || "",
        p.reviewerName || "",
        Number(p.rating) || 5,
        p.comment || "",
        p.createdAt || now.slice(0, 10),
      ]);
      return jsonOut({ ok: true, storedIn: "verified_reviews" });
    }

    if (action === "request_data") {
      const sheet = ss.getSheetByName("data_requests");
      if (!sheet) return jsonOut({ ok: false, error: "Run setupVarshaSheets() first" });
      sheet.appendRow([
        "REQ-" + Date.now(),
        now,
        p.talukaName || "",
        p.districtName || "",
        p.stateName || "",
        p.futureDataSlot || "",
      ]);
      return jsonOut({ ok: true, storedIn: "data_requests" });
    }

    if (action === "iot_ingest") {
      const sheet = ss.getSheetByName("iot_readings");
      if (!sheet) return jsonOut({ ok: false, error: "Run setupVarshaSheets() first" });
      const dist = Number(p.distanceCm) || 0;
      const h = Math.max(1, Number(p.tankHeightCm) || 200);
      const offset = Number(p.sensorOffsetCm) || 15;
      const cap = Math.max(1, Number(p.tankCapacityLitres) || 10000);
      const depth = Math.max(0, Math.min(h, h - Math.max(0, dist - offset)));
      const fillPct = Math.round((depth / h) * 1000) / 10;
      const volumeLitres = Math.round((depth / h) * cap);
      const alertStatus =
        Number(p.batteryMv) < 3400
          ? "battery_low"
          : fillPct >= 95
            ? "near_full_overflow"
            : fillPct <= 15
              ? "low_storage"
              : "ok";
      sheet.appendRow([
        p.recordedAt || now,
        p.deviceUid || "ESP32",
        p.sensorModel || "esp32_ultrasonic_v1",
        dist,
        h,
        offset,
        cap,
        fillPct,
        volumeLitres,
        Number(p.batteryMv) || 3900,
        Number(p.rssiDbm) || -68,
        alertStatus,
      ]);
      return jsonOut({
        ok: true,
        storedIn: "iot_readings",
        telemetry: { waterDepthCm: depth, fillPct: fillPct, volumeLitres: volumeLitres, alertStatus: alertStatus },
      });
    }

    if (action === "csr_pledge") {
      const sheet = ss.getSheetByName("csr_pledges");
      if (!sheet) return jsonOut({ ok: false, error: "Run setupVarshaSheets() first" });
      sheet.appendRow(["CSR-" + Date.now(), now, p.projectId || "", Number(p.amountInr) || 0, p.donorNote || ""]);
      return jsonOut({ ok: true, storedIn: "csr_pledges" });
    }

    return jsonOut({ ok: false, error: "Unknown action: " + action });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
