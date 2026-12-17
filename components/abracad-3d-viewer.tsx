"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type CadViewId = "iso" | "front" | "right" | "top";
export type CadLayoutMode = "assembly" | "print";
export type CadPartId = "base" | "lid" | "clamp" | "bolts";

export interface AbraCADViewerProps {
  widthMm: number;
  heightMm: number;
  explode: number; // 0..1
  layoutMode: CadLayoutMode;
  cameraView: CadViewId;
  hiddenParts: Record<CadPartId, boolean>;
  onReady?: () => void;
  onOrbitInteract?: () => void;
}

const MM_TO_UNIT = 1 / 25;
const DEPTH_MM = 58;
const LID_THICKNESS_MM = 6;
const CLAMP_HEIGHT_MM = 14;

const VIEW_ANGLES: Record<CadViewId, { theta: number; phi: number }> = {
  iso: { theta: 0.68, phi: 1.04 },
  front: { theta: 0, phi: 1.48 },
  right: { theta: Math.PI / 2, phi: 1.48 },
  top: { theta: 0.01, phi: 0.12 },
};

function createRoundedRectPath(w: number, d: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hd = d / 2;
  const cr = Math.min(r, hw * 0.45, hd * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + cr, -hd);
  shape.lineTo(hw - cr, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + cr);
  shape.lineTo(hw, hd - cr);
  shape.quadraticCurveTo(hw, hd, hw - cr, hd);
  shape.lineTo(-hw + cr, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - cr);
  shape.lineTo(-hw, -hd + cr);
  shape.quadraticCurveTo(-hw, -hd, -hw + cr, -hd);
  return shape;
}

function addCircleHole(shape: THREE.Shape, x: number, y: number, radius: number) {
  const hole = new THREE.Path();
  hole.absarc(x, y, radius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
}

function addSlotHole(shape: THREE.Shape, cx: number, cy: number, sw: number, sh: number) {
  const hw = sw / 2;
  const hh = sh / 2;
  const r = Math.min(hw, hh);
  const hole = new THREE.Path();
  hole.moveTo(cx - hw + r, cy - hh);
  hole.lineTo(cx + hw - r, cy - hh);
  hole.quadraticCurveTo(cx + hw, cy - hh, cx + hw, cy - hh + r);
  hole.lineTo(cx + hw, cy + hh - r);
  hole.quadraticCurveTo(cx + hw, cy + hh, cx + hw - r, cy + hh);
  hole.lineTo(cx - hw + r, cy + hh);
  hole.quadraticCurveTo(cx - hw, cy + hh, cx - hw, cy + hh - r);
  hole.lineTo(cx - hw, cy - hh + r);
  hole.quadraticCurveTo(cx - hw, cy - hh, cx - hw + r, cy - hh);
  shape.holes.push(hole);
}

function disposeGroupGeometries(group: THREE.Group) {
  const disposed = new Set<THREE.BufferGeometry>();
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Line) {
      if (obj.geometry && !disposed.has(obj.geometry)) {
        disposed.add(obj.geometry);
        obj.geometry.dispose();
      }
    }
  });
  group.clear();
}

function buildExtrudedPart(
  shape: THREE.Shape,
  height: number,
  bevel: number,
  material: THREE.Material,
  edgeMaterial: THREE.LineBasicMaterial,
): THREE.Group {
  const part = new THREE.Group();
  const depth = Math.max(0.05, height - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 2,
    curveSegments: 20,
  });
  // Rotate so extrusion extends along +Y and rests flush on y = 0.
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  part.add(mesh);

  const edges = new THREE.EdgesGeometry(geo, 24);
  const lines = new THREE.LineSegments(edges, edgeMaterial);
  part.add(lines);

  return part;
}

function buildBaseChassis(
  widthMm: number,
  heightMm: number,
  mat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
): THREE.Group {
  const w = widthMm * MM_TO_UNIT;
  const d = DEPTH_MM * MM_TO_UNIT;
  const h = heightMm * MM_TO_UNIT;
  const floorH = Math.min(0.24, h * 0.25);
  const wallH = Math.max(0.18, h - floorH);
  const cornerR = 0.24;
  const boltOffsetX = w / 2 - 0.26;
  const boltOffsetZ = d / 2 - 0.26;

  const group = new THREE.Group();

  // Solid base plate with 4 corner M4 mounting holes
  const floorShape = createRoundedRectPath(w, d, cornerR);
  addCircleHole(floorShape, -boltOffsetX, -boltOffsetZ, 0.085);
  addCircleHole(floorShape, boltOffsetX, -boltOffsetZ, 0.085);
  addCircleHole(floorShape, -boltOffsetX, boltOffsetZ, 0.085);
  addCircleHole(floorShape, boltOffsetX, boltOffsetZ, 0.085);
  const floorPart = buildExtrudedPart(floorShape, floorH, 0.022, mat, edgeMat);
  group.add(floorPart);

  // Perimeter housing walls with recessed inner pocket & bolt bosses
  const wallShape = createRoundedRectPath(w, d, cornerR);
  const pocketW = Math.max(0.7, w - 0.64);
  const pocketD = Math.max(0.65, d - 0.64);
  addSlotHole(wallShape, 0, 0, pocketW, pocketD);
  addCircleHole(wallShape, -boltOffsetX, -boltOffsetZ, 0.085);
  addCircleHole(wallShape, boltOffsetX, -boltOffsetZ, 0.085);
  addCircleHole(wallShape, -boltOffsetX, boltOffsetZ, 0.085);
  addCircleHole(wallShape, boltOffsetX, boltOffsetZ, 0.085);

  const wallsPart = buildExtrudedPart(wallShape, wallH, 0.02, mat, edgeMat);
  wallsPart.position.y = floorH - 0.015;
  group.add(wallsPart);

  return group;
}

function buildTopFaceplate(
  widthMm: number,
  mat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
): THREE.Group {
  const w = widthMm * MM_TO_UNIT;
  const d = DEPTH_MM * MM_TO_UNIT;
  const h = LID_THICKNESS_MM * MM_TO_UNIT;
  const boltOffsetX = w / 2 - 0.26;
  const boltOffsetZ = d / 2 - 0.26;

  const lidShape = createRoundedRectPath(w, d, 0.24);
  addCircleHole(lidShape, -boltOffsetX, -boltOffsetZ, 0.095);
  addCircleHole(lidShape, boltOffsetX, -boltOffsetZ, 0.095);
  addCircleHole(lidShape, -boltOffsetX, boltOffsetZ, 0.095);
  addCircleHole(lidShape, boltOffsetX, boltOffsetZ, 0.095);

  // Precision cooling / cable slots down the middle
  const slotW = Math.max(0.55, w * 0.42);
  addSlotHole(lidShape, 0, -0.34, slotW, 0.13);
  addSlotHole(lidShape, 0, 0, slotW, 0.13);
  addSlotHole(lidShape, 0, 0.34, slotW, 0.13);

  return buildExtrudedPart(lidShape, h, 0.02, mat, edgeMat);
}

function buildClampSaddle(
  widthMm: number,
  mat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
): THREE.Group {
  const spanW = Math.max(1.3, widthMm * 0.56 * MM_TO_UNIT);
  const depth = 30 * MM_TO_UNIT;
  const totalH = CLAMP_HEIGHT_MM * MM_TO_UNIT;
  const flangeH = totalH * 0.38;
  const hw = spanW / 2;
  const grooveR = Math.min(hw * 0.42, totalH * 0.58);

  // Side-profile extrusion for a clean U-saddle clamp with mounting ears
  const profile = new THREE.Shape();
  profile.moveTo(-hw, 0);
  profile.lineTo(hw, 0);
  profile.lineTo(hw, flangeH);
  profile.lineTo(hw * 0.62, flangeH);
  profile.lineTo(hw * 0.52, totalH);
  profile.lineTo(grooveR, totalH);
  profile.absarc(0, totalH, grooveR, 0, Math.PI, true);
  profile.lineTo(-hw * 0.52, totalH);
  profile.lineTo(-hw * 0.62, flangeH);
  profile.lineTo(-hw, flangeH);
  profile.closePath();

  const bevel = 0.018;
  const geo = new THREE.ExtrudeGeometry(profile, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  geo.computeVertexNormals();

  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const edges = new THREE.EdgesGeometry(geo, 22);
  group.add(new THREE.LineSegments(edges, edgeMat));
  return group;
}

function buildBolts(
  widthMm: number,
  mat: THREE.Material,
  edgeMat: THREE.LineBasicMaterial,
): THREE.Group {
  const w = widthMm * MM_TO_UNIT;
  const d = DEPTH_MM * MM_TO_UNIT;
  const ox = w / 2 - 0.26;
  const oz = d / 2 - 0.26;

  const group = new THREE.Group();
  const positions: [number, number][] = [
    [-ox, -oz],
    [ox, -oz],
    [-ox, oz],
    [ox, oz],
  ];

  const capGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.11, 18);
  const shankGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.34, 14);
  const capEdges = new THREE.EdgesGeometry(capGeo, 28);

  for (const [x, z] of positions) {
    const bolt = new THREE.Group();
    bolt.position.set(x, 0, z);

    const cap = new THREE.Mesh(capGeo, mat);
    cap.position.y = 0.055;
    bolt.add(cap);

    const capWire = new THREE.LineSegments(capEdges, edgeMat);
    capWire.position.y = 0.055;
    bolt.add(capWire);

    const shank = new THREE.Mesh(shankGeo, mat);
    shank.position.y = -0.17;
    bolt.add(shank);

    group.add(bolt);
  }

  return group;
}

function buildExplodeGuides(widthMm: number, heightMm: number): THREE.LineSegments {
  const w = widthMm * MM_TO_UNIT;
  const d = DEPTH_MM * MM_TO_UNIT;
  const ox = w / 2 - 0.26;
  const oz = d / 2 - 0.26;
  const topY = heightMm * MM_TO_UNIT + 2.15;

  const verts: number[] = [];
  const corners: [number, number][] = [
    [-ox, -oz],
    [ox, -oz],
    [-ox, oz],
    [ox, oz],
  ];
  for (const [x, z] of corners) {
    verts.push(x, 0.15, z, x, topY, z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  const mat = new THREE.LineDashedMaterial({
    color: 0x60a5fa,
    dashSize: 0.1,
    gapSize: 0.08,
    transparent: true,
    opacity: 0.6,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.computeLineDistances();
  return lines;
}

export function AbraCAD3DViewer({
  widthMm,
  heightMm,
  explode,
  layoutMode,
  cameraView,
  hiddenParts,
  onReady,
  onOrbitInteract,
}: AbraCADViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const propsRef = useRef({
    widthMm,
    heightMm,
    explode,
    layoutMode,
    cameraView,
    hiddenParts,
    onReady,
    onOrbitInteract,
    onGeometryChange: () => {},
    onStateChange: () => {},
  });

  useEffect(() => {
    propsRef.current.onReady = onReady;
    propsRef.current.onOrbitInteract = onOrbitInteract;
  }, [onReady, onOrbitInteract]);

  useEffect(() => {
    propsRef.current.widthMm = widthMm;
    propsRef.current.heightMm = heightMm;
    propsRef.current.onGeometryChange();
  }, [widthMm, heightMm]);

  useEffect(() => {
    propsRef.current.explode = explode;
    propsRef.current.layoutMode = layoutMode;
    propsRef.current.cameraView = cameraView;
    propsRef.current.hiddenParts = hiddenParts;
    propsRef.current.onStateChange();
  }, [explode, layoutMode, cameraView, hiddenParts]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0xdbeafe, 1.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(6, 10, 8);
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.9);
    rimLight.position.set(-7, 5, -6);
    const fillLight = new THREE.DirectionalLight(0xf97316, 0.7);
    fillLight.position.set(-4, 2, 7);
    scene.add(ambient, keyLight, rimLight, fillLight);

    // CAD Studio floor grid + Bambu Lab H3C print build plate
    const floorGroup = new THREE.Group();
    scene.add(floorGroup);

    const studioGrid = new THREE.GridHelper(16, 32, 0x334155, 0x1e293b);
    studioGrid.position.y = -0.01;
    floorGroup.add(studioGrid);

    // Build plate (visible in Print Layout mode)
    const plateGroup = new THREE.Group();
    const plateW = 10.6;
    const plateD = 9.4;
    const plateGeo = new THREE.BoxGeometry(plateW, 0.06, plateD);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x151c29,
      roughness: 0.75,
      metalness: 0.2,
    });
    const plateMesh = new THREE.Mesh(plateGeo, plateMat);
    plateMesh.position.y = -0.04;
    plateGroup.add(plateMesh);

    const plateOutlineGeo = new THREE.EdgesGeometry(plateGeo);
    const plateOutlineMat = new THREE.LineBasicMaterial({ color: 0x3b82f6 });
    const plateOutline = new THREE.LineSegments(plateOutlineGeo, plateOutlineMat);
    plateOutline.position.y = -0.04;
    plateGroup.add(plateOutline);

    const plateGrid = new THREE.GridHelper(plateD, 18, 0x2563eb, 0x1e293b);
    plateGrid.scale.x = plateW / plateD;
    plateGrid.position.y = -0.004;
    plateGroup.add(plateGrid);
    plateGroup.visible = false;
    floorGroup.add(plateGroup);

    // Subtle CAD world axes at origin
    const axesGroup = new THREE.Group();
    const axisLen = 0.85;
    const makeAxis = (to: [number, number, number], color: number) => {
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.005, 0),
        new THREE.Vector3(to[0], to[1] + 0.005, to[2]),
      ]);
      return new THREE.Line(g, new THREE.LineBasicMaterial({ color }));
    };
    axesGroup.add(
      makeAxis([axisLen, 0, 0], 0xd94826),
      makeAxis([0, axisLen, 0], 0x22c55e),
      makeAxis([0, 0, axisLen], 0x3b82f6),
    );
    axesGroup.position.set(-4.6, 0, 3.8);
    floorGroup.add(axesGroup);

    // Shared CAD materials
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.42,
      metalness: 0.08,
    });
    const baseEdgeMat = new THREE.LineBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.65,
    });

    const lidMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.36,
      metalness: 0.1,
    });
    const lidEdgeMat = new THREE.LineBasicMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.55,
    });

    const clampMat = new THREE.MeshStandardMaterial({
      color: 0xd94826,
      roughness: 0.44,
      metalness: 0.06,
    });
    const clampEdgeMat = new THREE.LineBasicMaterial({
      color: 0xfdba74,
      transparent: true,
      opacity: 0.7,
    });

    const boltMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.24,
      metalness: 0.86,
    });
    const boltEdgeMat = new THREE.LineBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.65,
    });

    // Assembly root & part holders
    const assemblyRoot = new THREE.Group();
    scene.add(assemblyRoot);

    const baseHolder = new THREE.Group();
    const lidHolder = new THREE.Group();
    const clampHolder = new THREE.Group();
    const boltsHolder = new THREE.Group();
    const guidesHolder = new THREE.Group();
    assemblyRoot.add(baseHolder, lidHolder, clampHolder, boltsHolder, guidesHolder);

    let guidesLine: THREE.LineSegments | null = null;

    const rebuildParts = () => {
      const { widthMm: w, heightMm: h } = propsRef.current;
      disposeGroupGeometries(baseHolder);
      disposeGroupGeometries(lidHolder);
      disposeGroupGeometries(clampHolder);
      disposeGroupGeometries(boltsHolder);
      if (guidesLine) {
        guidesLine.geometry.dispose();
        (guidesLine.material as THREE.Material).dispose();
        guidesHolder.clear();
      }

      baseHolder.add(buildBaseChassis(w, h, baseMat, baseEdgeMat));
      lidHolder.add(buildTopFaceplate(w, lidMat, lidEdgeMat));
      clampHolder.add(buildClampSaddle(w, clampMat, clampEdgeMat));
      boltsHolder.add(buildBolts(w, boltMat, boltEdgeMat));
      guidesLine = buildExplodeGuides(w, h);
      guidesHolder.add(guidesLine);
    };

    rebuildParts();

    // Animation state
    const initialAngles = VIEW_ANGLES[propsRef.current.cameraView];
    let camTheta = initialAngles.theta;
    let camPhi = initialAngles.phi;
    let targetTheta = initialAngles.theta;
    let targetPhi = initialAngles.phi;
    let camRadius = 9.4;
    let targetRadius = 9.4;
    let camTargetY = 0.8;
    let targetCamY = 0.8;
    let userOrbited = false;
    let lastPreset: CadViewId = propsRef.current.cameraView;

    let currentExplode = propsRef.current.explode;
    let currentPrintBlend = propsRef.current.layoutMode === "print" ? 1 : 0;

    let disposed = false;
    let inView = true;
    let pageVisible = document.visibilityState === "visible";
    let rafId = 0;
    let lastTime = 0;
    let idleTime = 0;
    let dragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let notifiedReady = false;

    const scheduleFrame = () => {
      if (disposed || rafId) return;
      rafId = window.requestAnimationFrame(renderTick);
    };

    const syncTargetsFromProps = () => {
      const p = propsRef.current;
      if (p.cameraView !== lastPreset) {
        lastPreset = p.cameraView;
        userOrbited = false;
        targetTheta = VIEW_ANGLES[p.cameraView].theta;
        targetPhi = VIEW_ANGLES[p.cameraView].phi;
      }
      const isPrint = p.layoutMode === "print";
      targetRadius = isPrint ? 13.4 : 9.4 + (p.widthMm - 84) * 0.025 + p.explode * 1.1;
      targetCamY = isPrint ? 0.35 : 0.72 + p.explode * 0.52;
      scheduleFrame();
    };

    propsRef.current.onGeometryChange = () => {
      rebuildParts();
      syncTargetsFromProps();
    };

    propsRef.current.onStateChange = () => {
      syncTargetsFromProps();
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      scheduleFrame();
    };

    const renderTick = (now: number) => {
      rafId = 0;
      if (disposed) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const p = propsRef.current;
      const k = reducedMotion ? 1 : 1 - Math.exp(-9 * dt);
      let needsAnother = false;

      // Interpolate explode & print-layout blend
      const desiredPrint = p.layoutMode === "print" ? 1 : 0;
      const desiredExplode = p.layoutMode === "print" ? 0 : p.explode;

      currentPrintBlend += (desiredPrint - currentPrintBlend) * k;
      currentExplode += (desiredExplode - currentExplode) * k;
      if (
        Math.abs(desiredPrint - currentPrintBlend) > 0.002 ||
        Math.abs(desiredExplode - currentExplode) > 0.002
      ) {
        needsAnother = true;
      } else {
        currentPrintBlend = desiredPrint;
        currentExplode = desiredExplode;
      }

      const w = p.widthMm * MM_TO_UNIT;
      const h = p.heightMm * MM_TO_UNIT;
      const lidH = LID_THICKNESS_MM * MM_TO_UNIT;

      // Assembled coordinates
      const baseAssemPos = new THREE.Vector3(0, 0, 0);
      const lidAssemPos = new THREE.Vector3(0, h + currentExplode * 0.95, 0);
      const clampAssemPos = new THREE.Vector3(0, h + lidH + currentExplode * 1.85, 0);
      const boltsAssemY = h + lidH + currentExplode * 1.55;

      // Print plate auto-oriented coordinates (all flat on y = 0)
      const plateGap = Math.max(2.15, w * 0.58 + 0.35);
      const basePrintPos = new THREE.Vector3(-plateGap, 0, -0.55);
      const lidPrintPos = new THREE.Vector3(plateGap, 0, -0.55);
      const clampPrintPos = new THREE.Vector3(0, 0, 1.95);

      baseHolder.position.lerpVectors(baseAssemPos, basePrintPos, currentPrintBlend);
      lidHolder.position.lerpVectors(lidAssemPos, lidPrintPos, currentPrintBlend);
      clampHolder.position.lerpVectors(clampAssemPos, clampPrintPos, currentPrintBlend);

      boltsHolder.position.set(0, boltsAssemY, 0);
      const boltScale = Math.max(0.001, 1 - currentPrintBlend);
      boltsHolder.scale.setScalar(boltScale);

      baseHolder.visible = !p.hiddenParts.base;
      lidHolder.visible = !p.hiddenParts.lid;
      clampHolder.visible = !p.hiddenParts.clamp;
      boltsHolder.visible = !p.hiddenParts.bolts && currentPrintBlend < 0.92;

      plateGroup.visible = currentPrintBlend > 0.05;
      studioGrid.visible = currentPrintBlend < 0.95;

      if (guidesLine) {
        const showGuides = currentExplode > 0.04 && currentPrintBlend < 0.15 && !p.hiddenParts.bolts;
        guidesHolder.visible = showGuides;
        const mat = guidesLine.material as THREE.LineDashedMaterial;
        mat.opacity = Math.min(0.65, currentExplode * 0.85) * (1 - currentPrintBlend);
      }

      // Gentle subtle turntable drift only on default ISO view before user drags
      if (!reducedMotion && !dragging && !userOrbited && p.cameraView === "iso" && inView && pageVisible) {
        idleTime += dt;
        targetTheta = VIEW_ANGLES.iso.theta + Math.sin(idleTime * 0.45) * 0.18;
        needsAnother = true;
      }

      camTheta += (targetTheta - camTheta) * k;
      camPhi += (targetPhi - camPhi) * k;
      camRadius += (targetRadius - camRadius) * k;
      camTargetY += (targetCamY - camTargetY) * k;

      if (
        Math.abs(targetTheta - camTheta) > 0.001 ||
        Math.abs(targetPhi - camPhi) > 0.001 ||
        Math.abs(targetRadius - camRadius) > 0.005 ||
        Math.abs(targetCamY - camTargetY) > 0.005
      ) {
        needsAnother = true;
      }

      const sinPhi = Math.sin(camPhi);
      camera.position.set(
        camRadius * sinPhi * Math.sin(camTheta),
        camTargetY + camRadius * Math.cos(camPhi),
        camRadius * sinPhi * Math.cos(camTheta),
      );
      camera.lookAt(0, camTargetY, 0);

      renderer.render(scene, camera);

      if (!notifiedReady) {
        notifiedReady = true;
        propsRef.current.onReady?.();
      }

      if (needsAnother && inView && pageVisible) {
        rafId = window.requestAnimationFrame(renderTick);
      } else {
        lastTime = 0;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      userOrbited = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      propsRef.current.onOrbitInteract?.();
      scheduleFrame();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      targetTheta -= dx * 0.0085;
      targetPhi = Math.min(1.5, Math.max(0.14, targetPhi - dy * 0.0075));
      scheduleFrame();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) scheduleFrame();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) scheduleFrame();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    resize();
    syncTargetsFromProps();

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);

      disposeGroupGeometries(baseHolder);
      disposeGroupGeometries(lidHolder);
      disposeGroupGeometries(clampHolder);
      disposeGroupGeometries(boltsHolder);
      if (guidesLine) {
        guidesLine.geometry.dispose();
        (guidesLine.material as THREE.Material).dispose();
      }

      plateGeo.dispose();
      plateMat.dispose();
      plateOutlineGeo.dispose();
      plateOutlineMat.dispose();
      studioGrid.dispose();
      plateGrid.dispose();
      axesGroup.traverse((obj) => {
        if (obj instanceof THREE.Line) {
          obj.geometry.dispose();
          (obj.material as THREE.Material).dispose();
        }
      });

      baseMat.dispose();
      baseEdgeMat.dispose();
      lidMat.dispose();
      lidEdgeMat.dispose();
      clampMat.dispose();
      clampEdgeMat.dispose();
      boltMat.dispose();
      boltEdgeMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full">
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D parametric CAD assembly viewport"
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />
    </div>
  );
}
