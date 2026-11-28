import fs from "node:fs";
import path from "node:path";

/**
 * Builds the compact EPSG:3857 Web Mercator India State (SOI-aligned) +
 * All-India Taluka dataset for offline-first Phase 1 Cold Map rendering.
 *
 * Usage:
 *   node scripts/build-india-map-sample.mjs <states.geojson> <talukas.geojson>
 */
const [, , statesPath, talukasPath] = process.argv;
if (!statesPath || !talukasPath) {
  console.error("Usage: node scripts/build-india-map-sample.mjs <states.geojson> <talukas.geojson>");
  process.exit(1);
}

const stGeo = JSON.parse(fs.readFileSync(statesPath, "utf8"));
const tkGeo = JSON.parse(fs.readFileSync(talukasPath, "utf8"));

function mercY(lat) {
  const rad = (lat * Math.PI) / 180;
  return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}
function mercX(lon) {
  return (lon * Math.PI) / 180;
}

const MX_MIN = mercX(68.09381544);
const MX_MAX = mercX(97.40794454);
const MY_MIN = mercY(6.75510053);
const MY_MAX = mercY(37.07695771);

const PAD_X = 55;
const PAD_Y = 50;
const SCALE = Math.min(
  (1100 - PAD_X * 2) / (MX_MAX - MX_MIN),
  (1240 - PAD_Y * 2) / (MY_MAX - MY_MIN),
);
const MAP_W = (MX_MAX - MX_MIN) * SCALE;
const MAP_H = (MY_MAX - MY_MIN) * SCALE;
const OFF_X = (1100 - MAP_W) / 2;
const OFF_Y = (1240 - MAP_H) / 2;

const proj = ([lon, lat]) => [
  Math.round(OFF_X + (mercX(lon) - MX_MIN) * SCALE),
  Math.round(OFF_Y + (MY_MAX - mercY(lat)) * SCALE),
];

function dp(pts, eps) {
  if (pts.length <= 3) return pts;
  let maxD = 0;
  let idx = 0;
  const [x1, y1] = pts[0];
  const [x2, y2] = pts[pts.length - 1];
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    let d;
    if (len2 === 0) d = Math.hypot(x0 - x1, y0 - y1);
    else {
      const t = Math.max(0, Math.min(1, ((x0 - x1) * dx + (y0 - y1) * dy) / len2));
      d = Math.hypot(x0 - (x1 + t * dx), y0 - (y1 + t * dy));
    }
    if (d > maxD) {
      maxD = d;
      idx = i;
    }
  }
  if (maxD > eps) {
    const l = dp(pts.slice(0, idx + 1), eps);
    const r = dp(pts.slice(idx), eps);
    return l.slice(0, -1).concat(r);
  }
  return [pts[0], pts[pts.length - 1]];
}

function ringToRel(ring, eps) {
  let pts = ring.map(proj);
  pts = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
  if (pts.length < 3) return "";
  if (pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
  if (pts.length < 3) return "";
  const simp = dp(pts.concat([pts[0]]), eps);
  simp.pop();
  if (simp.length < 3) return "";
  const segs = [];
  for (let i = 1; i < simp.length; i++) {
    segs.push(`${simp[i][0] - simp[i - 1][0]} ${simp[i][1] - simp[i - 1][1]}`);
  }
  return `M${simp[0][0]} ${simp[0][1]}l${segs.join(" ")}z`;
}

function geomToPath(geom, eps, maxRings = 6) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  const rings = polys
    .map((p) => p[0])
    .sort((a, b) => b.length - a.length)
    .slice(0, maxRings);
  return rings
    .map((r) => ringToRel(r, eps))
    .filter(Boolean)
    .join("");
}

const TELANGANA_DISTS = new Set([
  "Adilabad",
  "Hyderabad",
  "Karimnagar",
  "Khammam",
  "Mahbubnagar",
  "Medak",
  "Nalgonda",
  "Nizamabad",
  "Rangareddi",
  "Rangareddy",
  "Warangal",
]);

function normState(s, dist) {
  if (s === "Orissa") return "Odisha";
  if (s === "Uttaranchal") return "Uttarakhand";
  if (s === "Andaman and Nicobar") return "Andaman & Nicobar";
  if (s === "Dadra and Nagar Haveli" || s === "Daman and Diu") {
    return "Dadra and Nagar Haveli and Daman and Diu";
  }
  if (s === "Jammu and Kashmir") {
    return dist && (dist.includes("Ladakh") || dist.includes("Leh") || dist.includes("Kargil"))
      ? "Ladakh"
      : "Jammu & Kashmir";
  }
  if (s === "Andhra Pradesh" && dist && TELANGANA_DISTS.has(dist)) return "Telangana";
  return s;
}

function cleanTalukaName(name3, dist) {
  if (!name3 || /^n\.?a\.?/i.test(name3.trim()) || name3.trim() === "Unknown") {
    return `${dist ? dist.replace(/\s*\(.*?\)/g, "").trim() : "Sub-District"} HQ`;
  }
  return name3.trim();
}

const STATE_CODES = {
  Ladakh: ["LA", 77.6, 34.5],
  "Jammu & Kashmir": ["J&K", 74.9, 33.8],
  "Himachal Pradesh": ["HP", 77.2, 31.9],
  Punjab: ["PB", 75.4, 31.0],
  Uttarakhand: ["UK", 79.1, 30.1],
  Haryana: ["HR", 76.1, 29.1],
  Rajasthan: ["RJ", 73.8, 26.8],
  "Uttar Pradesh": ["UP", 80.7, 26.9],
  Bihar: ["BR", 85.7, 25.6],
  Gujarat: ["GJ", 71.5, 22.8],
  "Madhya Pradesh": ["MP", 78.3, 23.4],
  Chhattisgarh: ["CG", 82.0, 21.3],
  Jharkhand: ["JH", 85.4, 23.6],
  "West Bengal": ["WB", 87.8, 23.2],
  Odisha: ["OD", 84.4, 20.4],
  Maharashtra: ["MH", 75.8, 19.3],
  Telangana: ["TS", 79.1, 17.9],
  "Andhra Pradesh": ["AP", 79.6, 15.6],
  Karnataka: ["KA", 75.8, 14.8],
  Kerala: ["KL", 76.4, 10.4],
  "Tamil Nadu": ["TN", 78.4, 11.0],
  Assam: ["AS", 92.8, 26.2],
  "Arunachal Pradesh": ["AR", 94.7, 28.1],
  Meghalaya: ["ML", 91.3, 25.5],
  Manipur: ["MN", 93.9, 24.7],
  Mizoram: ["MZ", 92.8, 23.3],
  Nagaland: ["NL", 94.4, 26.1],
  Sikkim: ["SK", 88.5, 27.5],
  Tripura: ["TR", 91.7, 23.8],
  Goa: ["GA", 74.0, 15.4],
  Delhi: ["DL", 77.1, 28.6],
};

const states = stGeo.features
  .map((f) => {
    const name = f.properties.ST_NM || f.properties.NAME_1 || f.properties.st_nm;
    return [name, geomToPath(f.geometry, 1.0, 14)];
  })
  .filter((x) => x[1]);

const stateNames = [...new Set(states.map((x) => x[0]))];
const stIndex = Object.fromEntries(stateNames.map((n, i) => [n, i]));

const LIVE_STATES = new Set([
  "Maharashtra",
  "Karnataka",
  "Gujarat",
  "Rajasthan",
  "Tamil Nadu",
  "Kerala",
]);

const talukas = [];
for (const f of tkGeo.features) {
  const p = f.properties;
  const dist = (p.NAME_2 || "District").replace(/\s*\(.*?\)/g, "").trim();
  const st = normState(p.NAME_1 || "India", p.NAME_2 || "");
  const name = cleanTalukaName(p.NAME_3, p.NAME_2);
  const avail = LIVE_STATES.has(st) ? 1 : 0;
  const eps = avail ? 1.2 : 1.6;
  const svgPath = geomToPath(f.geometry, eps, 1);
  if (!svgPath) continue;
  const ring =
    f.geometry.type === "Polygon" ? f.geometry.coordinates[0] : f.geometry.coordinates[0][0];
  let x0 = 999;
  let x1 = -999;
  let y0 = 999;
  let y1 = -999;
  for (const c of ring) {
    if (c[0] < x0) x0 = c[0];
    if (c[0] > x1) x1 = c[0];
    if (c[1] < y0) y0 = c[1];
    if (c[1] > y1) y1 = c[1];
  }
  const lon = Math.round(((x0 + x1) / 2) * 100) / 100;
  const lat = Math.round(((y0 + y1) / 2) * 100) / 100;
  const [cx, cy] = proj([lon, lat]);
  let si = stIndex[st];
  if (si === undefined) {
    stateNames.push(st);
    si = stateNames.length - 1;
    stIndex[st] = si;
  }
  talukas.push([name, dist, si, lon, lat, avail, svgPath, cx, cy]);
}

function boxFromGeo(lonMin, lonMax, latMin, latMax) {
  const [x1, y1] = proj([lonMin, latMax]);
  const [x2, y2] = proj([lonMax, latMin]);
  return `${Math.max(0, x1)} ${Math.max(0, y1)} ${Math.max(40, x2 - x1)} ${Math.max(40, y2 - y1)}`;
}

const payload = {
  meta: {
    version: "india-talukas-mercator-2026.2",
    projection: "EPSG:3857",
    viewBox: [0, 0, 1100, 1240],
    liveStates: ["Maharashtra", "Karnataka", "Gujarat", "Rajasthan", "Tamil Nadu", "Kerala"],
    sources: [
      "Survey of India aligned undivided external boundary (Phase 1 sample; replace with official SOI Online Maps Portal shapefile in production)",
      "GADM / DataMeet sub-district taluka boundaries (ODbL / CC-BY)",
    ],
  },
  sn: stateNames,
  s: states,
  t: talukas,
  latLines: [8, 12, 16, 20, 24, 28, 32, 36].map((lat) => [lat, proj([68, lat])[1]]),
  lonLines: [70, 75, 80, 85, 90, 95].map((lon) => [lon, proj([lon, 20])[0]]),
  labels: Object.entries(STATE_CODES).map(([st, [code, lon, lat]]) => {
    const [x, y] = proj([lon, lat]);
    return [code, x, y, LIVE_STATES.has(st) ? 1 : 0];
  }),
  seaLabels: [
    ["ARABIAN SEA", ...proj([69.2, 15.2])],
    ["BAY OF BENGAL", ...proj([88.0, 14.8])],
  ],
  zooms: {
    india: "0 0 1100 1240",
    mhka: boxFromGeo(71.8, 81.4, 11.2, 22.4),
    north: boxFromGeo(71.5, 84.5, 25.0, 37.3),
    west: boxFromGeo(67.6, 81.4, 15.3, 30.6),
    south: boxFromGeo(73.2, 85.2, 7.6, 20.0),
    east: boxFromGeo(82.0, 97.8, 19.5, 29.8),
    pune: boxFromGeo(73.2, 75.3, 17.8, 19.4),
    blr: boxFromGeo(77.0, 78.3, 12.4, 13.5),
  },
};

const outSample = path.resolve("data/samples/india-talukas-mercator.json");
const outPublic = path.resolve("apps/web/public/data/india-talukas-mercator.json");
fs.mkdirSync(path.dirname(outSample), { recursive: true });
fs.mkdirSync(path.dirname(outPublic), { recursive: true });
const json = JSON.stringify(payload);
fs.writeFileSync(outSample, json, "utf8");
fs.writeFileSync(outPublic, json, "utf8");

console.log({
  states: states.length,
  totalTalukas: talukas.length,
  liveTalukas: talukas.filter((x) => x[5] === 1).length,
  pendingTalukas: talukas.filter((x) => x[5] === 0).length,
  bytes: json.length,
});
