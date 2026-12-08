"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  paintDuoCoverCanvas,
  paintDuoInnerCanvas,
  paintIpadCanvas,
  paintPhoneCanvas,
} from "@/lib/taptop-screen-canvas";

export type TapTopDeviceId = "iphone-duo" | "iphone-18-pro" | "ipad-mini";
export type DuoPosture = "closed" | "laptop" | "flat";
export type DuoSide = "inside" | "outside";

const MODEL_URLS: Record<TapTopDeviceId, string> = {
  "iphone-duo": "/models/taptop/iphone-duo.glb",
  "iphone-18-pro": "/models/taptop/iphone-18-pro.glb",
  "ipad-mini": "/models/taptop/ipad-mini.glb",
};

const POSTURE_ANGLES: Record<DuoPosture, number> = {
  closed: 0,
  laptop: 112,
  flat: 180,
};

type CachedModel = {
  root: THREE.Group;
  kind: "duo" | "rigid";
  setAngle?: (angle: number) => void;
  setInnerMode?: (mode: "laptop" | "flat") => void;
  dispose: () => void;
};

function disposeObjectTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    const mats = Array.isArray(object.material) ? object.material : [object.material];
    for (const mat of mats) {
      materials.add(mat);
      for (const value of Object.values(mat)) {
        if (value instanceof THREE.Texture) textures.add(value);
      }
    }
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
}

function buildDuoModel(asset: THREE.Group): CachedModel {
  const left = asset.getObjectByName("left-half");
  const right = asset.getObjectByName("right-half");
  const cover = asset.getObjectByName("cover-display");
  const innerLeft = asset.getObjectByName("inner-display-left");
  const innerRight = asset.getObjectByName("inner-display-right");

  if (
    !left ||
    !right ||
    !(cover instanceof THREE.Mesh) ||
    !(innerLeft instanceof THREE.Mesh) ||
    !(innerRight instanceof THREE.Mesh)
  ) {
    throw new Error("Duo model missing expected hinge or display meshes");
  }

  // Create HiDPI textures for cover and inner displays
  const coverCanvas = document.createElement("canvas");
  coverCanvas.width = 784;
  coverCanvas.height = 1140;
  paintDuoCoverCanvas(coverCanvas);
  const coverTex = new THREE.CanvasTexture(coverCanvas);
  coverTex.colorSpace = THREE.SRGBColorSpace;
  coverTex.minFilter = THREE.LinearFilter;
  coverTex.magFilter = THREE.LinearFilter;
  coverTex.generateMipmaps = false;

  const innerCanvas = document.createElement("canvas");
  innerCanvas.width = 1110;
  innerCanvas.height = 1580;
  paintDuoInnerCanvas(innerCanvas, "laptop");
  const innerTex = new THREE.CanvasTexture(innerCanvas);
  innerTex.colorSpace = THREE.SRGBColorSpace;
  innerTex.minFilter = THREE.LinearFilter;
  innerTex.magFilter = THREE.LinearFilter;
  innerTex.generateMipmaps = false;

  // Map cover-display UVs (faces -Z on left-half: right is -X, up is +Y)
  cover.geometry.computeBoundingBox();
  const coverBounds = cover.geometry.boundingBox!;
  const coverSize = coverBounds.getSize(new THREE.Vector3());
  const coverPos = cover.geometry.getAttribute("position");
  const coverUv = new Float32Array(coverPos.count * 2);
  for (let i = 0; i < coverPos.count; i++) {
    const nx = (coverPos.getX(i) - coverBounds.min.x) / coverSize.x;
    const ny = (coverPos.getY(i) - coverBounds.min.y) / coverSize.y;
    coverUv[i * 2] = 1 - nx;
    coverUv[i * 2 + 1] = ny;
  }
  cover.geometry.setAttribute("uv", new THREE.BufferAttribute(coverUv, 2));
  cover.material = new THREE.MeshBasicMaterial({ map: coverTex, toneMapped: false });

  // Map inner display UVs directly in laptop-mode portrait orientation:
  // When rolled +90deg around Z, +X is UP (top half = innerRight), -X is DOWN (bottom half = innerLeft),
  // +Y is LEFT, -Y is RIGHT.
  const innerBounds = new THREE.Box3();
  for (const mesh of [innerLeft, innerRight]) {
    mesh.geometry.computeBoundingBox();
    innerBounds.union(mesh.geometry.boundingBox!);
  }
  const innerSize = innerBounds.getSize(new THREE.Vector3());
  const innerMat = new THREE.MeshBasicMaterial({ map: innerTex, toneMapped: false });

  for (const mesh of [innerLeft, innerRight]) {
    const pos = mesh.geometry.getAttribute("position");
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uv[i * 2] = (innerBounds.max.y - pos.getY(i)) / innerSize.y;
      uv[i * 2 + 1] = (pos.getX(i) - innerBounds.min.x) / innerSize.x;
    }
    mesh.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    mesh.material = innerMat;
  }

  // Normalize scale from centimeters to ~2.4 scene units for consistent camera framing
  const root = new THREE.Group();
  const content = new THREE.Group();
  content.scale.setScalar(0.155);
  content.add(asset);
  root.add(content);

  let currentAngle = Number.NaN;
  let currentInnerMode: "laptop" | "flat" = "laptop";
  const localBounds = new THREE.Box3();
  const inverse = new THREE.Matrix4();
  const relative = new THREE.Matrix4();

  const setAngle = (angle: number) => {
    const clamped = Math.min(180, Math.max(0, angle));
    if (Math.abs(clamped - currentAngle) < 1e-4) return;
    currentAngle = clamped;
    const radians = ((180 - clamped) * Math.PI) / 360;
    left.rotation.y = radians;
    right.rotation.y = -radians;

    content.position.set(0, 0, 0);
    root.updateWorldMatrix(true, true);
    inverse.copy(root.matrixWorld).invert();
    localBounds.makeEmpty();
    asset.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
      if (!object.geometry.boundingBox) return;
      relative.multiplyMatrices(inverse, object.matrixWorld);
      localBounds.union(object.geometry.boundingBox.clone().applyMatrix4(relative));
    });
    content.position.copy(localBounds.getCenter(new THREE.Vector3())).negate();
  };

  setAngle(POSTURE_ANGLES.laptop);

  return {
    root,
    kind: "duo",
    setAngle,
    setInnerMode(mode: "laptop" | "flat") {
      if (mode === currentInnerMode) return;
      currentInnerMode = mode;
      paintDuoInnerCanvas(innerCanvas, mode);
      innerTex.needsUpdate = true;
    },
    dispose() {
      coverTex.dispose();
      innerTex.dispose();
      disposeObjectTree(asset);
    },
  };
}

function buildRigidModel(asset: THREE.Group, device: "iphone-18-pro" | "ipad-mini"): CachedModel {
  let display: THREE.Mesh | null = null;
  asset.traverse((object) => {
    if (object instanceof THREE.Mesh && object.name === "device-screen") {
      display = object;
    }
  });
  if (!display) {
    throw new Error(`Device model ${device} missing device-screen mesh`);
  }
  const screenMesh = display as THREE.Mesh;

  // Match iPad mini's sleeker 8.3" silhouette (0.69 aspect vs iPad Pro 13" 0.765)
  if (device === "ipad-mini") {
    asset.scale.set(0.9, 1, 1);
  }

  asset.updateMatrixWorld(true);
  screenMesh.geometry.computeBoundingBox();
  const bounds = screenMesh.geometry.boundingBox!;
  const size = bounds.getSize(new THREE.Vector3());
  const pos = screenMesh.geometry.getAttribute("position");
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - bounds.min.x) / size.x;
    uv[i * 2 + 1] = (pos.getY(i) - bounds.min.y) / size.y;
  }
  screenMesh.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  const screenCanvas = document.createElement("canvas");
  if (device === "iphone-18-pro") {
    screenCanvas.width = 720;
    screenCanvas.height = 1566;
    paintPhoneCanvas(screenCanvas);
  } else {
    screenCanvas.width = 1080;
    screenCanvas.height = 1540;
    paintIpadCanvas(screenCanvas);
  }

  const texture = new THREE.CanvasTexture(screenCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  screenMesh.material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });

  const root = new THREE.Group();
  const box = new THREE.Box3().setFromObject(asset);
  const center = box.getCenter(new THREE.Vector3());
  asset.position.sub(center);
  root.add(asset);

  return {
    root,
    kind: "rigid",
    dispose() {
      texture.dispose();
      disposeObjectTree(asset);
    },
  };
}

/** Computes the target hero orientation quaternion for a device/posture/side. */
function targetPoseQuaternion(
  device: TapTopDeviceId,
  posture: DuoPosture,
  side: DuoSide,
  angle: number,
): THREE.Quaternion {
  const q = new THREE.Quaternion();
  if (device === "iphone-duo") {
    if (side === "outside") {
      // Turn the cover display (on left-half, normal -Z) directly toward the viewer (+Z)
      const radians = ((180 - Math.min(180, Math.max(0, angle))) * Math.PI) / 360;
      const faceCover = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        Math.PI - radians,
      );
      const heroTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, -0.28, 0, "YXZ"));
      return q.copy(heroTilt).multiply(faceCover);
    }

    // Inside screen: roll +90deg around Z so the fold is horizontal (Mac screen top, keyboard bottom).
    // Negative X rotation pitches the top half upright and the bottom keyboard deck forward like a real laptop.
    const roll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
    if (posture === "laptop") {
      const hero = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.44, -0.32, 0, "YXZ"));
      return q.copy(hero).multiply(roll);
    }
    const flatHero = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.06, -0.18, 0, "YXZ"));
    return q.copy(flatHero).multiply(roll);
  }

  if (device === "iphone-18-pro") {
    return q.setFromEuler(new THREE.Euler(0.06, -0.26, 0, "YXZ"));
  }

  // iPad mini in sleek upright 3/4 showcase angle
  return q.setFromEuler(new THREE.Euler(0.08, -0.22, 0, "YXZ"));
}

export function TapTop3DViewer({
  device,
  posture,
  side,
  foldAngle,
  resetToken,
  onOrbitedChange,
}: {
  device: TapTopDeviceId;
  posture: DuoPosture;
  side: DuoSide;
  foldAngle: number;
  resetToken: number;
  onOrbitedChange: (orbited: boolean) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const stateRef = useRef({
    device,
    posture,
    side,
    targetAngle: foldAngle,
    currentAngle: foldAngle,
    targetQuat: targetPoseQuaternion(device, posture, side, foldAngle),
    currentQuat: targetPoseQuaternion(device, posture, side, foldAngle),
    userOrbited: false,
    dragging: false,
    lastX: 0,
    lastY: 0,
    invalidate: () => {},
  });

  // Update target pose when props change
  useEffect(() => {
    const s = stateRef.current;
    const deviceChanged = s.device !== device;
    s.device = device;
    s.posture = posture;
    s.side = side;
    s.targetAngle = foldAngle;
    s.targetQuat = targetPoseQuaternion(device, posture, side, foldAngle);
    s.userOrbited = false;
    onOrbitedChange(false);
    if (deviceChanged) {
      s.currentQuat.copy(s.targetQuat);
    }
    s.invalidate();
  }, [device, posture, side, foldAngle, resetToken, onOrbitedChange]);

  // Main WebGL setup + model loader lifecycle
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
      setStatus("error");
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    // Studio environment reflections + 4-light rig (inspired by t3code's device viewer)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0xffffff, 2.2);
    const keyLight = new THREE.DirectionalLight(0xf6f0e4, 4.2);
    keyLight.position.set(-4, 6, 8);
    const rimLight = new THREE.DirectionalLight(0x9ec5ff, 3.4);
    rimLight.position.set(5, 2, -5);
    const fillLight = new THREE.DirectionalLight(0xf5b83d, 1.1);
    fillLight.position.set(-5, -3, -4);
    scene.add(ambient, keyLight, rimLight, fillLight);

    const stage = new THREE.Group();
    scene.add(stage);

    const cache = new Map<TapTopDeviceId, CachedModel>();
    const loader = new GLTFLoader();
    let activeModel: CachedModel | null = null;
    let activeLoad: AbortController | null = null;
    let disposed = false;
    let rafId = 0;
    let lastTime = 0;

    const bounds = new THREE.Box3();
    const sizeVec = new THREE.Vector3();
    let currentCamDist = 5.4;

    const fitCameraDistance = () => {
      if (!activeModel) return 5.4;
      stage.updateWorldMatrix(true, true);
      bounds.setFromObject(stage);
      if (bounds.isEmpty()) return 5.4;
      bounds.getSize(sizeVec);
      const halfFov = (camera.fov * Math.PI) / 360;
      const tanY = Math.tan(halfFov);
      const tanX = tanY * Math.max(0.5, camera.aspect);
      const distY = sizeVec.y / (2 * tanY);
      const distX = sizeVec.x / (2 * tanX);
      return Math.max(3.1, Math.max(distX, distY) * 1.32 + sizeVec.z * 0.65);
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

      const s = stateRef.current;
      let needsAnotherFrame = false;

      if (activeModel) {
        // Animate fold angle for Duo
        if (activeModel.kind === "duo" && activeModel.setAngle) {
          const diff = s.targetAngle - s.currentAngle;
          if (reducedMotion || Math.abs(diff) < 0.08) {
            s.currentAngle = s.targetAngle;
          } else {
            s.currentAngle += diff * (1 - Math.exp(-10 * dt));
            needsAnotherFrame = true;
          }
          activeModel.setAngle(s.currentAngle);
          activeModel.setInnerMode?.(s.currentAngle >= 155 ? "flat" : "laptop");

          // If showing the outside screen while angle animates, keep cover facing viewer
          if (s.side === "outside" && !s.userOrbited) {
            s.targetQuat = targetPoseQuaternion("iphone-duo", s.posture, "outside", s.currentAngle);
          }
        }

        // Smoothly interpolate orientation unless dragging
        if (!s.dragging && !s.userOrbited) {
          const angleDiff = s.currentQuat.angleTo(s.targetQuat);
          if (reducedMotion || angleDiff < 0.002) {
            s.currentQuat.copy(s.targetQuat);
          } else {
            s.currentQuat.slerp(s.targetQuat, 1 - Math.exp(-9 * dt));
            needsAnotherFrame = true;
          }
        }

        stage.quaternion.copy(s.currentQuat);

        const targetDist = fitCameraDistance();
        const distDiff = targetDist - currentCamDist;
        if (reducedMotion || Math.abs(distDiff) < 0.005) {
          currentCamDist = targetDist;
        } else {
          currentCamDist += distDiff * (1 - Math.exp(-9 * dt));
          needsAnotherFrame = true;
        }
        camera.position.set(0, 0, currentCamDist);
        camera.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);

      if (needsAnotherFrame) {
        rafId = window.requestAnimationFrame(renderTick);
      } else {
        lastTime = 0;
      }
    };

    const scheduleFrame = () => {
      if (disposed || rafId) return;
      rafId = window.requestAnimationFrame(renderTick);
    };

    const installModel = (model: CachedModel) => {
      if (activeModel) stage.remove(activeModel.root);
      activeModel = model;
      stage.add(model.root);
      const s = stateRef.current;
      if (model.kind === "duo" && model.setAngle) {
        model.setAngle(s.currentAngle);
        model.setInnerMode?.(s.currentAngle >= 155 ? "flat" : "laptop");
      }
      stage.quaternion.copy(s.currentQuat);
      currentCamDist = fitCameraDistance();
      setStatus("ready");
      scheduleFrame();
    };

    const ensureDeviceLoaded = async (id: TapTopDeviceId) => {
      const cached = cache.get(id);
      if (cached) {
        if (activeModel !== cached) installModel(cached);
        return;
      }

      activeLoad?.abort();
      const controller = new AbortController();
      activeLoad = controller;
      setStatus("loading");

      try {
        const res = await fetch(MODEL_URLS[id], { signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buffer = await res.arrayBuffer();
        if (controller.signal.aborted || disposed) return;

        const gltf = await loader.parseAsync(buffer, "/models/taptop/");
        if (controller.signal.aborted || disposed) {
          disposeObjectTree(gltf.scene);
          return;
        }

        const built =
          id === "iphone-duo"
            ? buildDuoModel(gltf.scene)
            : buildRigidModel(gltf.scene, id);

        cache.set(id, built);
        if (stateRef.current.device === id && !disposed) {
          installModel(built);
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError" || disposed) return;
        setStatus("error");
      }
    };

    stateRef.current.invalidate = () => {
      void ensureDeviceLoaded(stateRef.current.device);
      scheduleFrame();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    void ensureDeviceLoaded(stateRef.current.device);

    // Pointer orbit interaction
    const onPointerDown = (event: PointerEvent) => {
      const s = stateRef.current;
      s.dragging = true;
      s.lastX = event.clientX;
      s.lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      const s = stateRef.current;
      if (!s.dragging) return;
      const dx = event.clientX - s.lastX;
      const dy = event.clientY - s.lastY;
      s.lastX = event.clientX;
      s.lastY = event.clientY;
      if (Math.abs(dx) + Math.abs(dy) < 0.5) return;

      if (!s.userOrbited) {
        s.userOrbited = true;
        onOrbitedChange(true);
      }

      const yaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.0085);
      const pitch = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.0085);
      s.currentQuat.premultiply(yaw).premultiply(pitch).normalize();
      scheduleFrame();
    };

    const onPointerUp = (event: PointerEvent) => {
      stateRef.current.dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    return () => {
      disposed = true;
      activeLoad?.abort();
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      for (const model of cache.values()) model.dispose();
      cache.clear();
      scene.environment = null;
      envTarget.dispose();
      renderer.dispose();
    };
  }, [onOrbitedChange]);

  return (
    <div
      ref={containerRef}
      className="relative h-[380px] w-full select-none sm:h-[460px]"
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D TapTop device preview"
        className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {status === "loading" ? (
        <div
          aria-live="polite"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="flex items-center gap-2.5 rounded-full border border-white/[0.1] bg-[#121826]/90 px-4 py-2 text-xs text-[#9AA4B2] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#F5B83D] motion-safe:animate-pulse" />
            <span className="taptop-mono">Loading 3D device…</span>
          </div>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <div className="max-w-sm space-y-2 rounded-2xl border border-white/[0.1] bg-[#121826] p-6">
            <p className="text-sm font-medium text-[#F2F5FA]">3D preview unavailable</p>
            <p className="text-xs leading-5 text-[#9AA4B2]">
              Your browser doesn&apos;t have WebGL enabled for the interactive device preview.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
