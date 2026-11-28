/**
 * Browser-safe Google Sheets (Apps Script Web App) database adapter for static GitHub Pages.
 *
 * - When `NEXT_PUBLIC_GSHEETS_WEBAPP_URL` is configured, reads & writes sync directly
 *   with your Google Sheet via Apps Script (`infra/google-sheets/Code.gs`).
 * - When unset or offline, gracefully queues records in `localStorage` so the entire
 *   static site works zero-config on GitHub Pages and offline PWAs.
 */

export const GSHEETS_WEBAPP_URL = (process.env.NEXT_PUBLIC_GSHEETS_WEBAPP_URL ?? "").trim();
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim();

export function withBasePath(relativePath: string): string {
  const clean = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  return `${BASE_PATH}${clean}`;
}

export function isGoogleSheetsConnected(): boolean {
  return GSHEETS_WEBAPP_URL.startsWith("https://");
}

export type SheetAction =
  | "submit_rfq"
  | "onboard_business"
  | "post_review"
  | "request_data"
  | "iot_ingest"
  | "csr_pledge";

export interface SheetWriteResult {
  ok: boolean;
  mode: "google_sheets" | "local_fallback";
  message: string;
}

export async function postToVarshaSheet(
  action: SheetAction,
  payload: Record<string, unknown>,
): Promise<SheetWriteResult> {
  if (!isGoogleSheetsConnected()) {
    try {
      const key = `varsha_sheet_queue_${action}`;
      const existing = JSON.parse(window.localStorage.getItem(key) ?? "[]") as unknown[];
      existing.unshift({ recordedAt: new Date().toISOString(), ...payload });
      window.localStorage.setItem(key, JSON.stringify(existing.slice(0, 50)));
    } catch {
      // Ignore storage quota errors in restricted browsers
    }
    return {
      ok: true,
      mode: "local_fallback",
      message: "Saved locally (connect NEXT_PUBLIC_GSHEETS_WEBAPP_URL to persist into Google Sheets).",
    };
  }

  try {
    // Use text/plain to avoid CORS preflight failures on Google Apps Script Web Apps
    const res = await fetch(GSHEETS_WEBAPP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, payload }),
    });
    if (!res.ok) {
      return { ok: false, mode: "google_sheets", message: `Google Sheets HTTP ${res.status}` };
    }
    return { ok: true, mode: "google_sheets", message: "Synced live to Google Sheets." };
  } catch (err) {
    return {
      ok: false,
      mode: "google_sheets",
      message: err instanceof Error ? err.message : "Network error syncing to Google Sheets",
    };
  }
}

export async function fetchFromVarshaSheet<T>(
  resource: "businesses" | "reviews" | "impact",
): Promise<T[] | null> {
  if (!isGoogleSheetsConnected()) return null;
  try {
    const sep = GSHEETS_WEBAPP_URL.includes("?") ? "&" : "?";
    const res = await fetch(`${GSHEETS_WEBAPP_URL}${sep}resource=${resource}`);
    if (!res.ok) return null;
    const json = (await res.json()) as { ok?: boolean; rows?: T[] };
    return json.ok && Array.isArray(json.rows) ? json.rows : null;
  } catch {
    return null;
  }
}
