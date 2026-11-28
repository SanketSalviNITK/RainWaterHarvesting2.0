export {
  FOOTPRINT_PRESETS,
  clampPointToPlot,
  computePolygonAreaM2,
  computePolygonBounds,
  computePolygonPerimeterM,
  distancePointToSegment,
  distanceToBuildingFootprintM,
  pointInPolygon,
  snapToGrid,
  type FootprintPreset,
  type FootprintPresetId,
  type Point2D,
} from "./footprint.js";
export {
  buildDefaultPlacement,
  computePipeSegments,
  snapComponentPosition,
  validateComponentPlacement,
  type PipeSegment,
  type PlacedRwhComponents,
  type PlacementIssue,
  type RwhComponentId,
} from "./components-layout.js";
export {
  disaggregateMonthlyToDaily,
  runDailyTimeMachine,
  type DailySimulationStep,
  type TimeMachineInput,
} from "./time-machine.js";
