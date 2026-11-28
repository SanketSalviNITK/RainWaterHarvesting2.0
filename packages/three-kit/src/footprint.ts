export interface Point2D {
  x: number;
  y: number;
}

export type FootprintPresetId = "rectangle" | "l_shape" | "courtyard" | "apartment";

export interface FootprintPreset {
  id: FootprintPresetId;
  label: string;
  description: string;
  buildingHeightM: number;
  vertices: readonly Point2D[];
}

export const FOOTPRINT_PRESETS: readonly FootprintPreset[] = [
  {
    id: "rectangle",
    label: "Urban Home (12×10 m)",
    description: "Standard 120 m² (1,292 sq.ft) rectangular RCC home",
    buildingHeightM: 6.2,
    vertices: [
      { x: -6, y: -5 },
      { x: 6, y: -5 },
      { x: 6, y: 5 },
      { x: -6, y: 5 },
    ],
  },
  {
    id: "l_shape",
    label: "L-Shape Bungalow",
    description: "172 m² (1,851 sq.ft) bungalow with front courtyard bay",
    buildingHeightM: 6.5,
    vertices: [
      { x: -8, y: -6 },
      { x: 8, y: -6 },
      { x: 8, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 6 },
      { x: -8, y: 6 },
    ],
  },
  {
    id: "courtyard",
    label: "2,400 sq.ft KSCST Plot",
    description: "224 m² (2,411 sq.ft) benchmark residence (BWSSB/KSCST reference)",
    buildingHeightM: 7.0,
    vertices: [
      { x: -8, y: -7 },
      { x: 8, y: -7 },
      { x: 8, y: 7 },
      { x: -8, y: 7 },
    ],
  },
  {
    id: "apartment",
    label: "RWA Apartment (400 m²)",
    description: "400 m² (4,306 sq.ft) multi-storey housing society roof",
    buildingHeightM: 12.0,
    vertices: [
      { x: -10, y: -10 },
      { x: 10, y: -10 },
      { x: 10, y: 10 },
      { x: -10, y: 10 },
    ],
  },
] as const;

export function snapToGrid(value: number, stepM = 0.5): number {
  return Math.round(value / stepM) * stepM;
}

export function clampPointToPlot(pt: Point2D, maxRadiusM = 14): Point2D {
  return {
    x: snapToGrid(Math.max(-maxRadiusM, Math.min(maxRadiusM, pt.x))),
    y: snapToGrid(Math.max(-maxRadiusM, Math.min(maxRadiusM, pt.y))),
  };
}

/**
 * Shoelace formula for simple 2D polygon plan area in square metres.
 */
export function computePolygonAreaM2(vertices: readonly Point2D[]): number {
  if (vertices.length < 3) return 0;
  let twiceArea = 0;
  for (let i = 0; i < vertices.length; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % vertices.length];
    if (!curr || !next) continue;
    twiceArea += curr.x * next.y - next.x * curr.y;
  }
  return Math.round(Math.abs(twiceArea / 2) * 10) / 10;
}

export function computePolygonPerimeterM(vertices: readonly Point2D[]): number {
  if (vertices.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < vertices.length; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % vertices.length];
    if (!curr || !next) continue;
    total += Math.hypot(next.x - curr.x, next.y - curr.y);
  }
  return Math.round(total * 10) / 10;
}

export function computePolygonBounds(vertices: readonly Point2D[]): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  widthM: number;
  depthM: number;
} {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const v of vertices) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
  }
  if (!Number.isFinite(minX)) {
    return { minX: -5, maxX: 5, minY: -5, maxY: 5, widthM: 10, depthM: 10 };
  }
  return { minX, maxX, minY, maxY, widthM: maxX - minX, depthM: maxY - minY };
}

export function pointInPolygon(pt: Point2D, vertices: readonly Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const vi = vertices[i];
    const vj = vertices[j];
    if (!vi || !vj) continue;
    const intersects =
      vi.y > pt.y !== vj.y > pt.y &&
      pt.x < ((vj.x - vi.x) * (pt.y - vi.y)) / (vj.y - vi.y + 1e-9) + vi.x;
    if (intersects) inside = !inside;
  }
  return inside;
}

export function distancePointToSegment(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

export function distanceToBuildingFootprintM(pt: Point2D, vertices: readonly Point2D[]): number {
  if (vertices.length < 3) return 0;
  if (pointInPolygon(pt, vertices)) return 0;
  let minD = Infinity;
  for (let i = 0; i < vertices.length; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % vertices.length];
    if (!a || !b) continue;
    const d = distancePointToSegment(pt, a, b);
    if (d < minD) minD = d;
  }
  return Math.round(minD * 100) / 100;
}
