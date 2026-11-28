"use client";

import type { RoofMaterial } from "@varsha/data-contracts";
import { formatIndianNumber, formatInr, formatLitres, m2ToSqFt } from "@varsha/i18n";
import type { LiveTalukaProfile } from "@varsha/map-kit";
import { designRwhSystem } from "@varsha/rwh-engine";
import {
  FOOTPRINT_PRESETS,
  buildDefaultPlacement,
  clampPointToPlot,
  computePipeSegments,
  computePolygonAreaM2,
  computePolygonPerimeterM,
  runDailyTimeMachine,
  snapComponentPosition,
  validateComponentPlacement,
  type FootprintPresetId,
  type PlacedRwhComponents,
  type Point2D,
  type RwhComponentId,
} from "@varsha/three-kit";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

interface DigitalTwin3DProps {
  profile: LiveTalukaProfile;
  roofMaterial: RoofMaterial;
  onSyncRoofAreaM2: (areaM2: number) => void;
  onOpenCalculator: () => void;
  onBackToMap: () => void;
}

type CameraPreset = "iso" | "top" | "cutaway";

const ROOF_COLORS: Record<RoofMaterial, number> = {
  flat_rcc: 0x94a3b8,
  metal_sheet: 0x64748b,
  sloped_tile: 0xb45309,
  asbestos_other: 0x78716c,
  paved_open: 0x475569,
};

export function DigitalTwin3D({
  profile,
  roofMaterial,
  onSyncRoofAreaM2,
  onOpenCalculator,
  onBackToMap,
}: DigitalTwin3DProps) {
  const [presetId, setPresetId] = useState<FootprintPresetId>("rectangle");
  const [vertices, setVertices] = useState<Point2D[]>(() =>
    FOOTPRINT_PRESETS[0] ? FOOTPRINT_PRESETS[0].vertices.map((v) => ({ ...v })) : [],
  );
  const [buildingHeightM, setBuildingHeightM] = useState(6.2);
  const [placement, setPlacement] = useState<PlacedRwhComponents>(() =>
    buildDefaultPlacement(FOOTPRINT_PRESETS[0]?.vertices ?? []),
  );
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [webglFailed, setWebglFailed] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("iso");
  const [dayIndex, setDayIndex] = useState(195); // Mid-July peak monsoon showcase by default
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 3 | 8>(3);

  // CAD vertex & component dragging state
  const [dragTarget, setDragTarget] = useState<
    { kind: "vertex"; idx: number } | { kind: "component"; id: RwhComponentId } | null
  >(null);
  const cadSvgRef = useRef<SVGSVGElement | null>(null);

  const roofAreaM2 = useMemo(() => Math.max(12, computePolygonAreaM2(vertices)), [vertices]);
  const perimeterM = useMemo(() => computePolygonPerimeterM(vertices), [vertices]);

  useEffect(() => {
    onSyncRoofAreaM2(roofAreaM2);
  }, [roofAreaM2, onSyncRoofAreaM2]);

  const design = useMemo(() => {
    return designRwhSystem({
      roofAreaM2,
      pavedOpenAreaM2: 30,
      roofMaterial,
      monthlyRainfallMm: [...profile.monthlyRainfallMm],
      designIntensityMmPerHr: profile.designIntensityMmPerHr,
      occupants: 4,
      demandTier: "non_potable_reuse",
      groundwaterCategory: profile.groundwaterCategory,
      postMonsoonWaterDepthM: profile.postMonsoonWaterDepthM,
      soilGroup: profile.soilGroup,
      jurisdiction: profile.jurisdiction,
      waterTariffInrPerKl: profile.waterTariffInrPerKl,
      dataVersions: profile.datasetVersions,
    });
  }, [roofAreaM2, roofMaterial, profile]);

  const dailySteps = useMemo(() => {
    return runDailyTimeMachine({
      monthlyRainfallMm: profile.monthlyRainfallMm,
      roofAreaM2,
      runoffCoefficient: design.harvest.runoffCoefficient,
      firstFlushMm: 1.0,
      tankCapacityLitres: design.recommendedTankLitres,
      dailyDemandLitres: Math.round(design.waterBalance.annualDemandLitres / 365),
      rechargePermitted: design.strategy.rechargePermitted,
    });
  }, [profile.monthlyRainfallMm, roofAreaM2, design]);

  const currentDay = dailySteps[dayIndex] ?? dailySteps[0];
  const placementIssues = useMemo(
    () => validateComponentPlacement(placement, vertices),
    [placement, vertices],
  );
  const pipeSegments = useMemo(
    () => computePipeSegments(placement, vertices),
    [placement, vertices],
  );

  // Time-machine playback timer
  useEffect(() => {
    if (!playing) return;
    const ms = speed === 8 ? 55 : speed === 3 ? 120 : 280;
    const id = window.setInterval(() => {
      setDayIndex((d) => (d + 1) % 365);
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, speed]);

  const sumpSpec = design.sumpDimensionOptions[1] ?? design.sumpDimensionOptions[0];
  const ringWellSpec =
    design.ringWellOptions.find((w) => w.diameterM === 1.2) ?? design.ringWellOptions[0];

  // Realistic 5-day infiltrating recharge head inside the hollow precast RCC ring well
  const ringWellState = useMemo(() => {
    const wellCap = Math.max(2500, ringWellSpec?.effectiveVolumeLitres ?? 3400);
    const decayWeights = [1.0, 0.65, 0.4, 0.22, 0.1];
    let headLitres = 0;
    for (let k = 0; k < decayWeights.length; k++) {
      const idx = (dayIndex - k + 365) % 365;
      const step = dailySteps[idx];
      const w = decayWeights[k] ?? 0;
      if (step) headLitres += step.overflowToRechargeLitres * w;
    }
    const todayOverflow = currentDay?.overflowToRechargeLitres ?? 0;
    const fillPct = Math.min(94, Math.round((headLitres / wellCap) * 100));
    return {
      todayOverflow,
      headLitres: Math.round(headLitres),
      fillPct,
      isOverflowing: todayOverflow > 0,
      isPercolating: headLitres > 50,
    };
  }, [dailySteps, dayIndex, currentDay, ringWellSpec]);

  // Three.js WebGL scene refs
  const mountRef = useRef<HTMLDivElement | null>(null);
  const orbitRef = useRef({ theta: 0.72, phi: 1.02, radius: 34, targetY: 1.5 });
  const simStateRef = useRef({
    rainMm: currentDay?.rainfallMm ?? 0,
    fillPct: currentDay?.tankFillPct ?? 50,
    wellFillPct: ringWellState.fillPct,
    overflowing: ringWellState.isOverflowing,
  });

  useEffect(() => {
    simStateRef.current = {
      rainMm: currentDay?.rainfallMm ?? 0,
      fillPct: currentDay?.tankFillPct ?? 50,
      wellFillPct: ringWellState.fillPct,
      overflowing: ringWellState.isOverflowing,
    };
  }, [currentDay, ringWellState]);

  useEffect(() => {
    if (cameraPreset === "iso") orbitRef.current = { theta: 0.72, phi: 1.02, radius: 34, targetY: 1.5 };
    if (cameraPreset === "top") orbitRef.current = { theta: 0.01, phi: 0.16, radius: 36, targetY: 0 };
    if (cameraPreset === "cutaway") orbitRef.current = { theta: 1.15, phi: 1.38, radius: 27, targetY: -0.8 };
  }, [cameraPreset]);

  // Mount & rebuild Three.js 3D Digital Twin whenever geometry/placement/design changes
  useEffect(() => {
    if (viewMode !== "3d" || webglFailed) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglFailed(true);
      setViewMode("2d");
      return;
    }

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x061325);
    scene.fog = new THREE.FogExp2(0x061325, 0.011);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 220);

    // Lighting
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.15);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xe0f2fe, 1.55);
    sun.position.set(18, 28, 16);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rim.position.set(-16, 12, -18);
    scene.add(rim);

    // Ground plot slab + translucent underground soil cutaway block
    const groundGrid = new THREE.GridHelper(34, 34, 0x1e3a5f, 0x132842);
    groundGrid.position.y = 0.02;
    scene.add(groundGrid);

    const soilGeo = new THREE.BoxGeometry(34, 5.2, 34);
    const soilMat = new THREE.MeshPhongMaterial({
      color: 0x0d2138,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const soilMesh = new THREE.Mesh(soilGeo, soilMat);
    soilMesh.position.y = -2.62;
    scene.add(soilMesh);

    // Extrude 3D Building directly from edited roof polygon
    if (vertices.length >= 3) {
      const shape = new THREE.Shape();
      vertices.forEach((v, idx) => {
        if (idx === 0) shape.moveTo(v.x, -v.y);
        else shape.lineTo(v.x, -v.y);
      });
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth: buildingHeightM,
        bevelEnabled: false,
      });
      extrudeGeo.rotateX(-Math.PI / 2);

      const wallMat = new THREE.MeshStandardMaterial({
        color: 0x1e3552,
        roughness: 0.72,
        metalness: 0.08,
      });
      const roofMat = new THREE.MeshStandardMaterial({
        color: ROOF_COLORS[roofMaterial] ?? 0x94a3b8,
        roughness: 0.58,
        metalness: roofMaterial === "metal_sheet" ? 0.55 : 0.1,
      });
      const building = new THREE.Mesh(extrudeGeo, [roofMat, wallMat]);
      scene.add(building);

      // Crisp cyan architectural wireframe edges
      const edges = new THREE.EdgesGeometry(extrudeGeo, 18);
      const line = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 }),
      );
      scene.add(line);
    }

    // 1. Wall-mounted First-Flush + KSCST PopUp Filter box
    const filterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.35, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35, metalness: 0.2 }),
    );
    filterMesh.position.set(placement.filter.x, 1.6, placement.filter.y);
    scene.add(filterMesh);

    // 2. Underground Storage Sump (scaled to @varsha/rwh-engine L×W×H) + live water mesh
    const sL = Math.max(1.5, Math.min(6.0, sumpSpec?.lengthM ?? 2.6));
    const sW = Math.max(1.4, Math.min(5.0, sumpSpec?.widthM ?? 2.0));
    const sD = Math.max(1.5, Math.min(3.5, sumpSpec?.depthM ?? 2.0));

    const sumpShell = new THREE.Mesh(
      new THREE.BoxGeometry(sL, sD, sW),
      new THREE.MeshPhysicalMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.24,
        roughness: 0.2,
      }),
    );
    sumpShell.position.set(placement.sump.x, -sD / 2 - 0.1, placement.sump.y);
    scene.add(sumpShell);

    const sumpEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(sL, sD, sW)),
      new THREE.LineBasicMaterial({ color: 0x38bdf8 }),
    );
    sumpEdges.position.copy(sumpShell.position);
    scene.add(sumpEdges);

    const sumpWaterGeo = new THREE.BoxGeometry(sL * 0.92, sD * 0.92, sW * 0.92);
    const sumpWaterMat = new THREE.MeshPhongMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.84,
    });
    const sumpWaterMesh = new THREE.Mesh(sumpWaterGeo, sumpWaterMat);
    sumpWaterMesh.position.set(placement.sump.x, -sD / 2 - 0.1, placement.sump.y);
    scene.add(sumpWaterMesh);

    // 3. Underground Hollow Precast RCC Ring Recharge Well (KSCST / Dr. A. R. Shivakumar)
    const rwR = Math.max(0.5, (ringWellSpec?.diameterM ?? 1.2) / 2);
    const rwD = Math.max(3.0, Math.min(6.5, ringWellSpec?.designDepthM ?? 3.0));
    const hasWellError = placementIssues.some((i) => i.component === "ring_well" && i.severity === "error");

    const wellGroup = new THREE.Group();
    wellGroup.position.set(placement.ring_well.x, 0, placement.ring_well.y);
    const ringCount = Math.max(4, Math.round(rwD / 0.5));
    for (let r = 0; r < ringCount; r++) {
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(rwR, rwR, 0.44, 24, 1, true),
        new THREE.MeshStandardMaterial({
          color: hasWellError ? 0xfb7185 : 0x94a3b8,
          roughness: 0.8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        }),
      );
      ring.position.y = -0.26 - r * (rwD / ringCount);
      wellGroup.add(ring);
    }

    const wellWaterMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(rwR * 0.85, rwR * 0.85, rwD * 0.85, 20),
      new THREE.MeshPhongMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 0.45,
        transparent: true,
        opacity: 0.72,
      }),
    );
    wellWaterMesh.position.y = -rwD / 2;
    wellGroup.add(wellWaterMesh);

    // Ground-level safety halo ring around recharge well
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(rwR + 0.12, rwR + 0.35, 32),
      new THREE.MeshBasicMaterial({
        color: hasWellError ? 0xfb7185 : 0x34d399,
        side: THREE.DoubleSide,
      }),
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.06;
    wellGroup.add(halo);
    scene.add(wellGroup);

    // 4. 3D Conveyance Pipes connecting Roof -> Filter -> Sump -> Recharge Well
    const pipeMeshes: THREE.Mesh[] = [];
    const addPipe = (p1: THREE.Vector3, p2: THREE.Vector3, colorHex: number) => {
      const dist = p1.distanceTo(p2);
      if (dist < 0.05) return;
      const geo = new THREE.CylinderGeometry(0.11, 0.11, dist, 10);
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.25,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      scene.add(mesh);
      pipeMeshes.push(mesh);
    };

    const inflowSeg = pipeSegments[0];
    if (inflowSeg) {
      // Vertical roof downpipe from roof eave to filter
      addPipe(
        new THREE.Vector3(inflowSeg.from.x, buildingHeightM, inflowSeg.from.y),
        new THREE.Vector3(inflowSeg.from.x, 1.6, inflowSeg.from.y),
        0x38bdf8,
      );
      addPipe(
        new THREE.Vector3(inflowSeg.from.x, 1.6, inflowSeg.from.y),
        new THREE.Vector3(placement.filter.x, 1.6, placement.filter.y),
        0x38bdf8,
      );
    }
    addPipe(
      new THREE.Vector3(placement.filter.x, 1.0, placement.filter.y),
      new THREE.Vector3(placement.sump.x, -0.3, placement.sump.y),
      0x0ea5e9,
    );
    addPipe(
      new THREE.Vector3(placement.sump.x, -0.45, placement.sump.y),
      new THREE.Vector3(placement.ring_well.x, -0.55, placement.ring_well.y),
      0x34d399,
    );

    // 5. Animated 3D Monsoon Rain Particle Field
    const DROP_COUNT = 900;
    const rainPos = new Float32Array(DROP_COUNT * 3);
    for (let i = 0; i < DROP_COUNT; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 32;
      rainPos[i * 3 + 1] = Math.random() * 20;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.24,
      transparent: true,
      opacity: 0.0,
    });
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    scene.add(rainPoints);

    // Pointer orbit controls (lightweight & zero extra deps)
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const dom = renderer.domElement;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      orbitRef.current.theta -= dx * 0.008;
      orbitRef.current.phi = Math.max(0.15, Math.min(1.48, orbitRef.current.phi - dy * 0.007));
    };
    const onUp = () => {
      dragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitRef.current.radius = Math.max(14, Math.min(60, orbitRef.current.radius + e.deltaY * 0.02));
    };

    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 460;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const { theta, phi, radius, targetY } = orbitRef.current;
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        targetY + radius * Math.cos(phi),
        radius * Math.sin(phi) * Math.cos(theta),
      );
      camera.lookAt(1.5, targetY, 0);

      // Update live tank & recharge water levels from Time-Machine
      const { rainMm, fillPct, wellFillPct } = simStateRef.current;
      const levelRatio = Math.max(0.04, fillPct / 100);
      sumpWaterMesh.scale.y = levelRatio;
      sumpWaterMesh.position.y = -sD - 0.1 + (sD * 0.92 * levelRatio) / 2 + 0.06;

      const wellLevel = Math.max(0.03, wellFillPct / 100);
      wellWaterMesh.scale.y = wellLevel;
      wellWaterMesh.position.y = -rwD + (rwD * 0.85 * wellLevel) / 2;

      // Animate 3D monsoon rain particles proportional to mm/day
      const rainAlpha = rainMm <= 0.1 ? 0 : Math.min(0.92, 0.25 + rainMm / 35);
      rainMat.opacity = rainAlpha;
      if (rainAlpha > 0) {
        const attr = rainGeo.getAttribute("position") as THREE.BufferAttribute;
        const speedY = 0.22 + Math.min(0.45, rainMm * 0.01);
        for (let i = 0; i < DROP_COUNT; i++) {
          let y = attr.getY(i) - speedY;
          if (y < 0) y = 18 + Math.random() * 4;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      dom.removeEventListener("wheel", onWheel);
      renderer.dispose();
    };
  }, [
    viewMode,
    webglFailed,
    vertices,
    buildingHeightM,
    roofMaterial,
    placement,
    placementIssues,
    pipeSegments,
    sumpSpec,
    ringWellSpec,
  ]);

  // Helper to convert SVG mouse coords -> plot metres (-16..+16)
  const svgEventToPlotMetres = (e: React.PointerEvent<SVGSVGElement>): Point2D => {
    const svg = cadSvgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 32 - 16;
    const ny = ((e.clientY - rect.top) / rect.height) * 32 - 16;
    return { x: nx, y: ny };
  };

  const handleCadMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragTarget) return;
    const raw = svgEventToPlotMetres(e);
    if (dragTarget.kind === "vertex") {
      const snapped = clampPointToPlot(raw, 12);
      setVertices((prev) => prev.map((v, i) => (i === dragTarget.idx ? snapped : v)));
    } else {
      const snapped = snapComponentPosition(dragTarget.id, raw, vertices, 14.5);
      setPlacement((prev) => ({ ...prev, [dragTarget.id]: snapped }));
    }
  };

  const applyPreset = (id: FootprintPresetId) => {
    const found = FOOTPRINT_PRESETS.find((p) => p.id === id);
    if (!found) return;
    const nextVerts = found.vertices.map((v) => ({ ...v }));
    setPresetId(id);
    setVertices(nextVerts);
    setBuildingHeightM(found.buildingHeightM);
    setPlacement(buildDefaultPlacement(nextVerts));
  };

  const handleDownloadJson = () => {
    const exportDoc = {
      exportedAt: new Date().toISOString(),
      taluka: profile.taluka,
      roofPolygonMetres: vertices,
      roofAreaM2,
      placedRwhComponentsMetres: placement,
      placementValidation: placementIssues,
      designOutput: design,
    };
    const blob = new Blob([JSON.stringify(exportDoc, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `varsha-rwh-3d-design-${profile.taluka.name.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-label="Interactive 3D RWH Digital Twin" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Context & Preset Bar */}
      <div className="card" style={{ padding: "12px 16px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
          <button type="button" onClick={onBackToMap} className="btn btn-outline">
            ← India Map
          </button>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700 }}>
              3D Digital Twin · {profile.taluka.name} ({profile.taluka.state})
            </div>
            <div className="mono" style={{ fontSize: 11, color: "var(--muted-fg)" }}>
              Roof {formatIndianNumber(roofAreaM2)} m² ({formatIndianNumber(m2ToSqFt(roofAreaM2))} sq.ft) · Perimeter{" "}
              {perimeterM} m · {formatIndianNumber(profile.annualRainfallMm)} mm/yr
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <div className="seg-group" role="group" aria-label="View mode 3D or 2D fallback">
            <button
              type="button"
              onClick={() => setViewMode("3d")}
              disabled={webglFailed}
              className={`btn ${viewMode === "3d" ? "btn-primary" : ""}`}
            >
              3D WebGL
            </button>
            <button
              type="button"
              onClick={() => setViewMode("2d")}
              className={`btn ${viewMode === "2d" ? "btn-primary" : ""}`}
            >
              2D Schematic
            </button>
          </div>
          <button type="button" onClick={handleDownloadJson} className="btn btn-outline">
            ↓ Export Design JSON
          </button>
          <button type="button" onClick={onOpenCalculator} className="btn btn-primary" style={{ padding: "7px 12px" }}>
            Full BOM &amp; Citations →
          </button>
        </div>
      </div>

      {/* Main 12-Col Split: 3D Twin Viewport (7) + Interactive Roof & Placement CAD Editor (5) */}
      <div className="grid-12">
        {/* LEFT 7 COLS: 3D WEBGL TWIN + TIME MACHINE */}
        <div className="card col-span-7" style={{ display: "flex", flexDirection: "column" }}>
          <div className="map-toolbar">
            <span style={{ fontSize: 12, fontWeight: 700 }}>
              {viewMode === "3d"
                ? "Interactive 3D Building & Underground Aquifer Cutaway"
                : "2D Low-Spec Fallback Architectural Cutaway"}
            </span>
            <div className="seg-group" role="group" aria-label="3D Camera presets">
              <button
                type="button"
                onClick={() => setCameraPreset("iso")}
                className={`btn ${cameraPreset === "iso" ? "btn-primary" : ""}`}
              >
                Isometric
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset("top")}
                className={`btn ${cameraPreset === "top" ? "btn-primary" : ""}`}
              >
                Top Roof
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset("cutaway")}
                className={`btn ${cameraPreset === "cutaway" ? "btn-primary" : ""}`}
              >
                Underground Sump
              </button>
            </div>
          </div>

          <div style={{ position: "relative", minHeight: 455, background: "#061325" }}>
            {/* Live Weather & Tank Telemetry HUD */}
            {currentDay && (
              <div
                className="map-overlay-pill mono"
                style={{ top: 10, left: 12, display: "flex", gap: 12, flexWrap: "wrap" }}
              >
                <span>
                  📅 <strong>{currentDay.label}</strong>
                </span>
                <span>🌧 {currentDay.rainfallMm} mm/day</span>
                <span style={{ color: "#38bdf8" }}>
                  💧 Sump {currentDay.tankFillPct}% ({formatIndianNumber(currentDay.tankVolumeLitres)} L)
                </span>
                <span style={{ color: ringWellState.isOverflowing ? "#34d399" : "var(--muted-fg)" }}>
                  ↻ Ring Well {ringWellState.fillPct}%
                  {ringWellState.isOverflowing
                    ? ` (+${formatIndianNumber(ringWellState.todayOverflow)} L overflow)`
                    : ""}
                </span>
              </div>
            )}

            {viewMode === "3d" && !webglFailed ? (
              <div
                ref={mountRef}
                style={{ width: "100%", height: 455, cursor: "grab" }}
                aria-label="3D WebGL interactive rainwater harvesting scene. Drag to orbit, scroll to zoom."
              />
            ) : (
              /* Automatic 2D Engineering Fallback View (ADR-0003) */
              <svg viewBox="0 0 640 390" style={{ width: "100%", height: 455, display: "block" }}>
                {/* Sky & Underground Soil Strata */}
                <rect x="0" y="0" width="640" height="225" fill="#071930" />
                <rect x="0" y="225" width="640" height="165" fill="#0f2338" />
                <line x1="0" y1="225" x2="640" y2="225" stroke="#38bdf8" strokeWidth="1.5" />

                {/* Live Rain Streaks when raining */}
                {(currentDay?.rainfallMm ?? 0) > 0.2 && (
                  <g stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="6 10" opacity={Math.min(0.9, 0.35 + (currentDay?.rainfallMm ?? 0) / 30)}>
                    {[90, 125, 160, 195, 230, 265].map((rx) => (
                      <line key={rx} x1={rx + 12} y1="36" x2={rx} y2="96" className="anim-pipe-flow" />
                    ))}
                  </g>
                )}

                {/* House elevation */}
                <rect x="70" y="100" width="205" height="125" fill="#1e3552" stroke="#38bdf8" strokeWidth="1.5" />
                <rect x="64" y="92" width="217" height="10" fill="#94a3b8" />
                <text x="172" y="164" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">
                  Roof: {formatIndianNumber(roofAreaM2)} m²
                </text>
                <text x="172" y="182" textAnchor="middle" fill="#94a3b8" fontSize="10">
                  {(currentDay?.inflowLitres ?? 0) > 0
                    ? `Inflow: +${formatIndianNumber(currentDay?.inflowLitres ?? 0)} L/day`
                    : "Dry Day (0 L inflow)"}
                </text>

                {/* Downpipe + PopUp Filter */}
                <polyline points="275,102 310,102 310,254 374,254" fill="none" stroke="#1e3a5f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
                <polyline
                  points="275,102 310,102 310,254 374,254"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={(currentDay?.inflowLitres ?? 0) > 0 ? "4" : "2"}
                  strokeDasharray={(currentDay?.inflowLitres ?? 0) > 0 ? "8 6" : undefined}
                  className={(currentDay?.inflowLitres ?? 0) > 0 ? "anim-pipe-flow" : undefined}
                />
                <rect x="295" y="152" width="30" height="44" rx="4" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.2" />
                <text x="310" y="144" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="600">
                  KSCST Filter
                </text>

                {/* Underground Storage Sump with live water level */}
                <rect x="374" y="244" width="110" height="88" fill="#081a2f" stroke="#38bdf8" strokeWidth="2" />
                <rect
                  x="378"
                  y={244 + 84 - Math.round((82 * (currentDay?.tankFillPct ?? 0)) / 100)}
                  width="102"
                  height={Math.round((82 * (currentDay?.tankFillPct ?? 0)) / 100)}
                  fill="#0ea5e9"
                  opacity="0.86"
                />
                <text x="429" y="293" textAnchor="middle" fill="#f0f9ff" fontSize="12" fontWeight="700">
                  {currentDay?.tankFillPct ?? 0}%
                </text>
                <text x="429" y="348" textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="600">
                  Sump ({formatIndianNumber(design.recommendedTankLitres)} L)
                </text>

                {/* Overflow Pipe from Sump (x=484, y=256) to Hollow Precast Ring Well (x=540, y=256) */}
                <line x1="484" y1="256" x2="540" y2="256" stroke="#1e3a5f" strokeWidth="7" />
                <line
                  x1="484"
                  y1="256"
                  x2="540"
                  y2="256"
                  stroke={ringWellState.isOverflowing ? "#34d399" : "#2e5c52"}
                  strokeWidth={ringWellState.isOverflowing ? "4" : "2"}
                  strokeDasharray={ringWellState.isOverflowing ? "6 5" : undefined}
                  className={ringWellState.isOverflowing ? "anim-pipe-flow" : undefined}
                />
                {ringWellState.isOverflowing && (
                  <text x="512" y="246" textAnchor="middle" fill="#34d399" fontSize="9.5" fontWeight="700">
                    OVERFLOW →
                  </text>
                )}

                {/* Hollow Precast RCC Ring Recharge Well with LIVE Overflow Stream & Rising Water Level */}
                <rect x="540" y="244" width="58" height="106" fill="#081a2f" stroke="#34d399" strokeWidth="2" />
                {/* Live water column inside ring well */}
                {ringWellState.fillPct > 0 && (
                  <rect
                    x="543"
                    y={244 + 103 - Math.round((98 * ringWellState.fillPct) / 100)}
                    width="52"
                    height={Math.round((98 * ringWellState.fillPct) / 100)}
                    fill="#10b981"
                    opacity="0.82"
                  />
                )}
                {/* Cascading waterfall jet entering ring well during active overflow */}
                {ringWellState.isOverflowing && (
                  <line
                    x1="546"
                    y1="256"
                    x2="546"
                    y2={244 + 103 - Math.round((98 * ringWellState.fillPct) / 100)}
                    stroke="#6ee7b7"
                    strokeWidth="3"
                    strokeDasharray="5 4"
                    className="anim-pipe-flow"
                  />
                )}
                {/* Precast RCC ring joints */}
                {[266, 288, 310, 332].map((ry) => (
                  <line key={ry} x1="540" y1={ry} x2="598" y2={ry} stroke="#94a3b8" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="4 3" />
                ))}
                {/* Aquifer seepage waves below open bottom when water is infiltrating */}
                {ringWellState.isPercolating && (
                  <g fill="none" stroke="#34d399" strokeWidth="1.3" opacity="0.72">
                    <path d="M546 356 Q569 364 592 356" />
                    <path d="M538 364 Q569 374 600 364" opacity="0.45" />
                  </g>
                )}
                <text x="569" y="302" textAnchor="middle" fill="#f0fdf4" fontSize="11" fontWeight="700">
                  {ringWellState.fillPct}%
                </text>
                <text x="569" y="382" textAnchor="middle" fill="#34d399" fontSize="10.5" fontWeight="600">
                  Ring Well ({ringWellSpec?.designDepthM ?? 3} m)
                  {ringWellState.isOverflowing ? ` · +${formatIndianNumber(ringWellState.todayOverflow)} L` : ""}
                </text>
              </svg>
            )}

            <div
              className="map-overlay-pill mono"
              style={{ bottom: 10, left: 12, color: "var(--muted-fg)", borderColor: "var(--border)" }}
            >
              Drag to orbit 360° · Scroll to zoom · Sump {sumpSpec?.lengthM}×{sumpSpec?.widthM}×{sumpSpec?.depthM} m · Ring Well ⌀{ringWellSpec?.diameterM}×{ringWellSpec?.designDepthM} m
            </div>
          </div>

          {/* 365-Day Rainfall Time-Machine Player */}
          <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="btn btn-primary"
                  style={{ minWidth: 82 }}
                >
                  {playing ? "❚❚ Pause" : "▶ Play Year"}
                </button>
                <div className="seg-group" role="group" aria-label="Playback speed">
                  {([1, 3, 8] as const).map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpeed(sp)}
                      className={`btn ${speed === sp ? "btn-primary" : ""}`}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                <button type="button" onClick={() => setDayIndex(105)} className="btn btn-outline" style={{ fontSize: 11 }}>
                  Dry Apr
                </button>
                <button type="button" onClick={() => setDayIndex(195)} className="btn btn-outline" style={{ fontSize: 11 }}>
                  SW Monsoon Jul
                </button>
                <button type="button" onClick={() => setDayIndex(295)} className="btn btn-outline" style={{ fontSize: 11 }}>
                  NE Monsoon Oct
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={364}
              value={dayIndex}
              onChange={(e) => setDayIndex(Number(e.target.value))}
              aria-label="Scrub day of year (Jan 1 to Dec 31)"
              className="range-slider"
            />

            {currentDay && (
              <div className="grid-4" style={{ fontSize: 11 }}>
                <div className="subcard">
                  <div style={{ color: "var(--muted-fg)" }}>YTD Harvested</div>
                  <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: "#38bdf8" }}>
                    {formatLitres(currentDay.cumulativeHarvestLitres)}
                  </div>
                </div>
                <div className="subcard">
                  <div style={{ color: "var(--muted-fg)" }}>YTD Recharged</div>
                  <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: "var(--emerald)" }}>
                    {formatLitres(currentDay.cumulativeRechargedLitres)}
                  </div>
                </div>
                <div className="subcard">
                  <div style={{ color: "var(--muted-fg)" }}>Tankers Avoided</div>
                  <div className="mono" style={{ fontSize: 14, fontWeight: 700 }}>
                    {Math.round(currentDay.cumulativeDemandMetLitres / 6000)} tankers
                  </div>
                </div>
                <div className="subcard">
                  <div style={{ color: "var(--muted-fg)" }}>Est. CAPEX Mid</div>
                  <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: "var(--amber)" }}>
                    {formatInr(design.economics.capexMidInr)}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT 5 COLS: INTERACTIVE ROOF VERTEX & COMPONENT PLACEMENT CAD EDITOR */}
        <aside className="card card-pad col-span-5" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 15 }}>Roof Vertex &amp; Component Placement Editor</h2>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "var(--muted-fg)" }}>
              Drag blue roof corners to reshape your building or drag <strong>Filter (F)</strong>,{" "}
              <strong>Sump (S)</strong>, and <strong>Ring Well (W)</strong> (0.5 m grid snap).
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {FOOTPRINT_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`btn ${presetId === p.id ? "btn-primary" : "btn-outline"}`}
                style={{ fontSize: 11 }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Interactive 32m × 32m Metric CAD Plot SVG */}
          <div style={{ background: "#061325", border: "1px solid var(--border)", borderRadius: 10, overflow: "hidden" }}>
            <svg
              ref={cadSvgRef}
              viewBox="-16 -16 32 32"
              style={{ width: "100%", height: 310, display: "block", touchAction: "none" }}
              onPointerMove={handleCadMove}
              onPointerUp={() => setDragTarget(null)}
              onPointerLeave={() => setDragTarget(null)}
            >
              {/* 2m metric grid lines */}
              {Array.from({ length: 17 }, (_, i) => i * 2 - 16).map((g) => (
                <g key={`g-${g}`}>
                  <line x1={g} y1={-16} x2={g} y2={16} stroke="#162e4a" strokeWidth="0.08" />
                  <line x1={-16} y1={g} x2={16} y2={g} stroke="#162e4a" strokeWidth="0.08" />
                </g>
              ))}

              {/* Pipe routing segments */}
              {pipeSegments.map((seg, i) => (
                <line
                  key={`p-${i}`}
                  x1={seg.from.x}
                  y1={seg.from.y}
                  x2={seg.to.x}
                  y2={seg.to.y}
                  stroke={seg.kind === "overflow" ? "#34d399" : "#38bdf8"}
                  strokeWidth="0.28"
                  strokeDasharray={seg.kind === "overflow" ? "0.6 0.35" : undefined}
                />
              ))}

              {/* Roof polygon */}
              <polygon
                points={vertices.map((v) => `${v.x},${v.y}`).join(" ")}
                fill="rgba(14, 165, 233, 0.24)"
                stroke="#38bdf8"
                strokeWidth="0.24"
              />

              {/* Draggable roof corner vertices */}
              {vertices.map((v, idx) => (
                <circle
                  key={`v-${idx}`}
                  cx={v.x}
                  cy={v.y}
                  r="0.72"
                  fill="#0ea5e9"
                  stroke="#f8fafc"
                  strokeWidth="0.18"
                  style={{ cursor: "move" }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDragTarget({ kind: "vertex", idx });
                  }}
                />
              ))}

              {/* Draggable RWH Components: Filter, Sump, Ring Well */}
              <g
                style={{ cursor: "grab" }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragTarget({ kind: "component", id: "filter" });
                }}
              >
                <rect
                  x={placement.filter.x - 0.85}
                  y={placement.filter.y - 0.85}
                  width="1.7"
                  height="1.7"
                  rx="0.3"
                  fill="#38bdf8"
                  stroke="#031323"
                  strokeWidth="0.16"
                />
                <text x={placement.filter.x} y={placement.filter.y + 0.4} textAnchor="middle" fontSize="1.15" fontWeight="800" fill="#031323">
                  F
                </text>
              </g>

              <g
                style={{ cursor: "grab" }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragTarget({ kind: "component", id: "sump" });
                }}
              >
                <rect
                  x={placement.sump.x - 1.35}
                  y={placement.sump.y - 1.05}
                  width="2.7"
                  height="2.1"
                  rx="0.3"
                  fill="#0284c7"
                  stroke="#e0f2fe"
                  strokeWidth="0.16"
                />
                <text x={placement.sump.x} y={placement.sump.y + 0.4} textAnchor="middle" fontSize="1.15" fontWeight="800" fill="#f0f9ff">
                  S
                </text>
              </g>

              <g
                style={{ cursor: "grab" }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setDragTarget({ kind: "component", id: "ring_well" });
                }}
              >
                <circle
                  cx={placement.ring_well.x}
                  cy={placement.ring_well.y}
                  r="1.15"
                  fill={placementIssues.some((i) => i.component === "ring_well" && i.severity === "error") ? "#fb7185" : "#10b981"}
                  stroke="#f8fafc"
                  strokeWidth="0.16"
                />
                <text x={placement.ring_well.x} y={placement.ring_well.y + 0.4} textAnchor="middle" fontSize="1.15" fontWeight="800" fill="#031323">
                  W
                </text>
              </g>
            </svg>
          </div>

          {/* Live CGWB / KSCST Placement Safety Check */}
          <div className="subcard">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, marginBottom: 6 }}>
              <strong>CGWB / KSCST Placement Safety Check</strong>
              <span className={`pill ${placementIssues.length === 0 ? "pill-emerald" : "pill-rose"}`}>
                {placementIssues.length === 0 ? "✓ Clearances Safe" : `${placementIssues.length} Alert(s)`}
              </span>
            </div>
            {placementIssues.length === 0 ? (
              <p style={{ margin: 0, fontSize: 12, color: "var(--muted-fg)" }}>
                Recharge ring well meets ≥ 1.5 m foundation clearance and ≥ 2.0 m sump separation. Total pipe run:{" "}
                <strong className="mono" style={{ color: "var(--fg)" }}>
                  {pipeSegments.reduce((a, b) => a + b.lengthM, 0).toFixed(1)} m
                </strong>
                .
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {placementIssues.map((iss, idx) => (
                  <div key={idx} style={{ fontSize: 11, color: iss.severity === "error" ? "var(--rose)" : "var(--amber)" }}>
                    <strong>{iss.severity.toUpperCase()}:</strong> {iss.message}
                    <div className="mono" style={{ fontSize: 10, color: "var(--muted-fg)" }}>
                      Cite: {iss.citation}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
