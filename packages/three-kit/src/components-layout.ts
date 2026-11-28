import {
  computePolygonBounds,
  distanceToBuildingFootprintM,
  snapToGrid,
  type Point2D,
} from "./footprint.js";

export type RwhComponentId = "filter" | "sump" | "ring_well";

export interface PlacedRwhComponents {
  /** Wall-mounted first-flush + KSCST PopUp filter junction */
  filter: Point2D;
  /** Underground rectangular storage sump center */
  sump: Point2D;
  /** Hollow precast RCC ring recharge well center */
  ring_well: Point2D;
}

export interface PlacementIssue {
  component: RwhComponentId;
  severity: "warning" | "error";
  message: string;
  citation: string;
}

export interface PipeSegment {
  from: Point2D;
  to: Point2D;
  kind: "inflow" | "filtered" | "overflow";
  lengthM: number;
}

/**
 * Generates clean, KSCST/CGWB-compliant default component positions outside the roof footprint.
 */
export function buildDefaultPlacement(vertices: readonly Point2D[]): PlacedRwhComponents {
  const b = computePolygonBounds(vertices);
  return {
    filter: { x: snapToGrid(b.maxX + 0.5), y: snapToGrid(b.minY + 1.5) },
    sump: { x: snapToGrid(b.maxX + 3.0), y: snapToGrid(b.minY + 2.0) },
    ring_well: { x: snapToGrid(b.maxX + 4.5), y: snapToGrid(b.maxY - 1.0) },
  };
}

/**
 * Snaps a dragged component onto a 0.5 m site grid within the plot boundary.
 */
export function snapComponentPosition(
  id: RwhComponentId,
  rawPos: Point2D,
  vertices: readonly Point2D[],
  plotHalfSpanM = 16,
): Point2D {
  const clamped: Point2D = {
    x: snapToGrid(Math.max(-plotHalfSpanM, Math.min(plotHalfSpanM, rawPos.x))),
    y: snapToGrid(Math.max(-plotHalfSpanM, Math.min(plotHalfSpanM, rawPos.y))),
  };

  if (id === "filter") {
    // Snap filter near the closest exterior wall vertex/edge
    const b = computePolygonBounds(vertices);
    if (distanceToBuildingFootprintM(clamped, vertices) === 0) {
      return { x: snapToGrid(b.maxX + 0.5), y: clamped.y };
    }
  }
  return clamped;
}

/**
 * Evaluates CGWB & KSCST engineering setback rules for placed RWH components.
 */
export function validateComponentPlacement(
  placement: PlacedRwhComponents,
  vertices: readonly Point2D[],
): PlacementIssue[] {
  const issues: PlacementIssue[] = [];

  const wellSetback = distanceToBuildingFootprintM(placement.ring_well, vertices);
  if (wellSetback < 1.5) {
    issues.push({
      component: "ring_well",
      severity: "error",
      message: `Recharge ring well is only ${wellSetback} m from building foundation (min 1.5 m clearance required to prevent foundation dampness/settlement).`,
      citation: "CGWB Manual on Artificial Recharge (2007) & KSCST RWH Guidelines",
    });
  }

  const sumpSetback = distanceToBuildingFootprintM(placement.sump, vertices);
  if (sumpSetback === 0) {
    issues.push({
      component: "sump",
      severity: "warning",
      message:
        "Storage sump sits under the building footprint—ensure structural slab & maintenance manhole clearance.",
      citation: "BIS IS 15797:2008 Sec 6.4",
    });
  }

  const sumpToWell = Math.hypot(
    placement.sump.x - placement.ring_well.x,
    placement.sump.y - placement.ring_well.y,
  );
  if (sumpToWell < 2.0) {
    issues.push({
      component: "ring_well",
      severity: "warning",
      message: `Ring well is ${sumpToWell.toFixed(1)} m from sump wall; maintain ≥ 2.0 m separation to avoid hydrostatic uplift on empty sump walls.`,
      citation: "KSCST Engineering Practice (Dr. A. R. Shivakumar)",
    });
  }

  return issues;
}

/**
 * Computes orthogonal/direct conveyance pipe runs from nearest roof corner -> filter -> sump -> recharge well.
 */
export function computePipeSegments(
  placement: PlacedRwhComponents,
  vertices: readonly Point2D[],
): PipeSegment[] {
  // Pick roof corner nearest the filter as downpipe drop point
  let downpipe: Point2D = vertices[0] ?? { x: 5, y: -4 };
  let bestDist = Infinity;
  for (const v of vertices) {
    const d = Math.hypot(v.x - placement.filter.x, v.y - placement.filter.y);
    if (d < bestDist) {
      bestDist = d;
      downpipe = v;
    }
  }

  const seg = (from: Point2D, to: Point2D, kind: PipeSegment["kind"]): PipeSegment => ({
    from,
    to,
    kind,
    lengthM: Math.round(Math.hypot(to.x - from.x, to.y - from.y) * 10) / 10,
  });

  return [
    seg(downpipe, placement.filter, "inflow"),
    seg(placement.filter, placement.sump, "filtered"),
    seg(placement.sump, placement.ring_well, "overflow"),
  ];
}
