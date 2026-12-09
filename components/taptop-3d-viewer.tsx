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

export type TapTopDeviceId = "iphone-duo" | "iphone-18-pro" | "ipad";
export type DuoViewId = "laptop" | "flat" | "closed";

const MODEL_URLS: Record<TapTopDeviceId, string> = {
  "iphone-duo": "/models/taptop/iphone-duo.glb",
  "iphone-18-pro": "/models/taptop/iphone-18-pro.glb",
  ipad: "/models/taptop/ipad-mini.glb",
};

const BACKGROUND_PRELOAD_ORDER: TapTopDeviceId[] = ["iphone-18-pro", "ipad", "iphone-duo"];

const VIEW_ANGLES: Record<DuoViewId, number> = {
  laptop: 112,
  flat: 180,
  closed: 0,
};

// Maximum interactive peek tilt (~20 degrees) before rubber-banding & springing back.
const MAX_TILT_RAD = (20 * Math.PI) / 180;
const TRANSITION_OUT_MS = 160;
// Duration over which floating ramps smoothly from 0 -> 1 after a poster handoff.
const FLOAT_RAMP_SECONDS = 1.4;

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

  setAngle(VIEW_ANGLES.laptop);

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

function buildRigidModel(asset: THREE.Group, device: "iphone-18-pro" | "ipad"): CachedModel {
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
    screenCanvas.height = 1440;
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

function targetPoseQuaternion(
  device: TapTopDeviceId,
  duoView: DuoViewId,
  angle: number,
): THREE.Quaternion {
  const q = new THREE.Quaternion();
  if (device === "iphone-duo") {
    if (duoView === "closed") {
      const radians = ((180 - Math.min(180, Math.max(0, angle))) * Math.PI) / 360;
      const faceCover = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        Math.PI - radians,
      );
      const heroTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.06, -0.22, 0, "YXZ"));
      return q.copy(heroTilt).multiply(faceCover);
    }

    const roll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
    if (duoView === "laptop") {
      const hero = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.44, -0.32, 0, "YXZ"));
      return q.copy(hero).multiply(roll);
    }
    const flatHero = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.04, -0.16, 0, "YXZ"));
    return q.copy(flatHero).multiply(roll);
  }

  if (device === "iphone-18-pro") {
    return q.setFromEuler(new THREE.Euler(0.04, -0.16, 0, "YXZ"));
  }

  return q.setFromEuler(new THREE.Euler(0.05, -0.14, 0, "YXZ"));
}

export function TapTop3DViewer({
  device,
  duoView,
  onInteract,
  onFirstFrame,
  onPosterNeeded,
}: {
  device: TapTopDeviceId;
  duoView: DuoViewId;
  onInteract?: () => void;
  onFirstFrame?: () => void;
  onPosterNeeded?: (needed: boolean) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [smoothFade, setSmoothFade] = useState(false);
  const [canvasVisible, setCanvasVisible] = useState(false);

  const initialAngle = VIEW_ANGLES[duoView];
  const stateRef = useRef({
    device,
    displayedDevice: null as TapTopDeviceId | null,
    duoView,
    targetAngle: initialAngle,
    currentAngle: initialAngle,
    targetQuat: targetPoseQuaternion(device, duoView, initialAngle),
    currentQuat: targetPoseQuaternion(device, duoView, initialAngle),
    enterScale: 1,
    enterY: 0,
    enterTwist: 0,
    exiting: false,
    dragging: false,
    movedEnough: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    rawYaw: 0,
    rawPitch: 0,
    dragYaw: 0,
    dragPitch: 0,
    dragYawVel: 0,
    dragPitchVel: 0,
    onPropUpdate: () => {},
    onInteract,
    onFirstFrame,
    onPosterNeeded,
  });

  useEffect(() => {
    stateRef.current.onInteract = onInteract;
    stateRef.current.onFirstFrame = onFirstFrame;
    stateRef.current.onPosterNeeded = onPosterNeeded;
  }, [onInteract, onFirstFrame, onPosterNeeded]);

  useEffect(() => {
    const s = stateRef.current;
    const nextAngle = VIEW_ANGLES[duoView];
    s.device = device;
    s.duoView = duoView;
    s.targetAngle = nextAngle;
    s.targetQuat = targetPoseQuaternion(device, duoView, nextAngle);
    s.onPropUpdate();
  }, [device, duoView]);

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
      // Leave the static posters visible cleanly when WebGL isn't available.
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 5.2);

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
    const inFlight = new Map<TapTopDeviceId, Promise<CachedModel>>();
    const unmountController = new AbortController();
    const loader = new GLTFLoader();
    let activeModel: CachedModel | null = null;
    let swapTimer: number | null = null;
    let preloadTimer: number | null = null;
    let preloadStarted = false;
    let notifiedFirstFrame = false;
    let disposed = false;
    let inView = true;
    let pageVisible = document.visibilityState === "visible";
    let rafId = 0;
    let lastTime = 0;
    let floatElapsed = 0;

    const bounds = new THREE.Box3();
    const sizeVec = new THREE.Vector3();
    const floatEuler = new THREE.Euler(0, 0, 0, "YXZ");
    const floatQuat = new THREE.Quaternion();
    const dragEuler = new THREE.Euler(0, 0, 0, "YXZ");
    const dragQuat = new THREE.Quaternion();
    const twistQuat = new THREE.Quaternion();
    const yAxis = new THREE.Vector3(0, 1, 0);
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let currentCamDist = 5.2;

    const hitsActiveModel = (clientX: number, clientY: number) => {
      if (!activeModel) return false;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      pointerNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -(((clientY - rect.top) / rect.height) * 2 - 1),
      );
      raycaster.setFromCamera(pointerNdc, camera);
      return raycaster.intersectObject(activeModel.root, true).length > 0;
    };

    const fitCameraDistance = () => {
      if (!activeModel) return 5.2;
      const prevScale = stage.scale.x;
      const prevY = stage.position.y;
      stage.scale.setScalar(1);
      stage.position.y = 0;
      stage.updateWorldMatrix(true, true);
      bounds.setFromObject(stage);
      stage.scale.setScalar(prevScale);
      stage.position.y = prevY;
      if (bounds.isEmpty()) return 5.2;
      bounds.getSize(sizeVec);
      const halfFov = (camera.fov * Math.PI) / 360;
      const tanY = Math.tan(halfFov);
      const tanX = tanY * Math.max(0.5, camera.aspect);
      const distY = sizeVec.y / (2 * tanY);
      const distX = sizeVec.x / (2 * tanX);
      return Math.max(2.95, Math.max(distX, distY) * 1.24 + sizeVec.z * 0.62);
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

    const shouldKeepFloating = () => !reducedMotion && inView && pageVisible && activeModel !== null;

    const renderTick = (now: number) => {
      rafId = 0;
      if (disposed) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const s = stateRef.current;
      let needsAnotherFrame = false;

      if (activeModel) {
        if (activeModel.kind === "duo" && activeModel.setAngle) {
          const diff = s.targetAngle - s.currentAngle;
          if (reducedMotion || Math.abs(diff) < 0.08) {
            s.currentAngle = s.targetAngle;
          } else {
            s.currentAngle += diff * (1 - Math.exp(-8.5 * dt));
            needsAnotherFrame = true;
          }
          activeModel.setAngle(s.currentAngle);
          activeModel.setInnerMode?.(s.currentAngle >= 155 ? "flat" : "laptop");

          if (s.device === "iphone-duo" && !s.exiting && s.duoView === "closed") {
            s.targetQuat = targetPoseQuaternion("iphone-duo", "closed", s.currentAngle);
          }
        }

        if (!s.exiting) {
          const angleDiff = s.currentQuat.angleTo(s.targetQuat);
          if (reducedMotion || angleDiff < 0.002) {
            s.currentQuat.copy(s.targetQuat);
          } else {
            s.currentQuat.slerp(s.targetQuat, 1 - Math.exp(-8 * dt));
            needsAnotherFrame = true;
          }
        }

        const targetDragYaw = s.dragging ? MAX_TILT_RAD * Math.tanh(s.rawYaw / MAX_TILT_RAD) : 0;
        const targetDragPitch = s.dragging ? MAX_TILT_RAD * Math.tanh(s.rawPitch / MAX_TILT_RAD) : 0;

        if (s.dragging) {
          const follow = 1 - Math.exp(-26 * dt);
          s.dragYaw += (targetDragYaw - s.dragYaw) * follow;
          s.dragPitch += (targetDragPitch - s.dragPitch) * follow;
          s.dragYawVel = 0;
          s.dragPitchVel = 0;
          needsAnotherFrame = true;
        } else if (
          Math.abs(s.dragYaw) > 0.0008 ||
          Math.abs(s.dragPitch) > 0.0008 ||
          Math.abs(s.dragYawVel) > 0.002 ||
          Math.abs(s.dragPitchVel) > 0.002
        ) {
          if (reducedMotion) {
            s.dragYaw = 0;
            s.dragPitch = 0;
            s.dragYawVel = 0;
            s.dragPitchVel = 0;
          } else {
            const stiffness = 175;
            const damping = 17;
            s.dragYawVel += (-stiffness * s.dragYaw - damping * s.dragYawVel) * dt;
            s.dragPitchVel += (-stiffness * s.dragPitch - damping * s.dragPitchVel) * dt;
            s.dragYaw += s.dragYawVel * dt;
            s.dragPitch += s.dragPitchVel * dt;
            needsAnotherFrame = true;
          }
        } else {
          s.dragYaw = 0;
          s.dragPitch = 0;
          s.dragYawVel = 0;
          s.dragPitchVel = 0;
        }

        const targetScale = s.exiting ? 0.88 : 1;
        const targetEnterY = s.exiting ? -0.14 : 0;
        const targetTwist = s.exiting ? 0.24 : 0;
        const transitionSpeed = s.exiting ? 15 : 9.5;
        if (reducedMotion) {
          s.enterScale = 1;
          s.enterY = 0;
          s.enterTwist = 0;
        } else {
          const k = 1 - Math.exp(-transitionSpeed * dt);
          s.enterScale += (targetScale - s.enterScale) * k;
          s.enterY += (targetEnterY - s.enterY) * k;
          s.enterTwist += (targetTwist - s.enterTwist) * k;
          if (
            Math.abs(s.enterScale - targetScale) > 0.002 ||
            Math.abs(s.enterY - targetEnterY) > 0.002 ||
            Math.abs(s.enterTwist - targetTwist) > 0.002
          ) {
            needsAnotherFrame = true;
          }
        }

        // Smoothstep ramp from 0 -> 1 so any handoff from a still poster starts at exact rest.
        let floatY = 0;
        if (shouldKeepFloating()) {
          floatElapsed += dt;
          const t = Math.min(1, floatElapsed / FLOAT_RAMP_SECONDS);
          const ramp = t * t * (3 - 2 * t);
          floatY = Math.sin(floatElapsed * 1.15) * 0.048 * ramp;
          const swayYaw = Math.sin(floatElapsed * 0.72) * 0.048 * ramp;
          const swayPitch = Math.sin(floatElapsed * 0.9) * 0.024 * ramp;
          floatEuler.set(swayPitch, swayYaw, 0, "YXZ");
          floatQuat.setFromEuler(floatEuler);
          needsAnotherFrame = true;
        } else {
          floatQuat.identity();
        }

        dragEuler.set(s.dragPitch, s.dragYaw, 0, "YXZ");
        dragQuat.setFromEuler(dragEuler);
        twistQuat.setFromAxisAngle(yAxis, s.enterTwist);

        stage.quaternion
          .copy(dragQuat)
          .multiply(twistQuat)
          .multiply(floatQuat)
          .multiply(s.currentQuat);
        stage.scale.setScalar(s.enterScale);
        stage.position.set(0, floatY + s.enterY, 0);

        const targetDist = fitCameraDistance();
        const distDiff = targetDist - currentCamDist;
        if (reducedMotion || Math.abs(distDiff) < 0.005) {
          currentCamDist = targetDist;
        } else {
          currentCamDist += distDiff * (1 - Math.exp(-8.5 * dt));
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

    const fetchAndBuildModel = (id: TapTopDeviceId): Promise<CachedModel> => {
      const cached = cache.get(id);
      if (cached) return Promise.resolve(cached);
      const existing = inFlight.get(id);
      if (existing) return existing;

      const promise = (async () => {
        const res = await fetch(MODEL_URLS[id], { signal: unmountController.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buffer = await res.arrayBuffer();
        if (unmountController.signal.aborted || disposed) {
          throw new DOMException("Aborted", "AbortError");
        }
        const gltf = await loader.parseAsync(buffer, "/models/taptop/");
        if (unmountController.signal.aborted || disposed) {
          disposeObjectTree(gltf.scene);
          throw new DOMException("Aborted", "AbortError");
        }
        const built =
          id === "iphone-duo"
            ? buildDuoModel(gltf.scene)
            : buildRigidModel(gltf.scene, id);
        cache.set(id, built);
        return built;
      })().finally(() => {
        inFlight.delete(id);
      });

      inFlight.set(id, promise);
      return promise;
    };

    const startBackgroundPreload = () => {
      if (preloadStarted || disposed) return;
      preloadStarted = true;
      preloadTimer = window.setTimeout(() => {
        preloadTimer = null;
        void (async () => {
          for (const nextId of BACKGROUND_PRELOAD_ORDER) {
            if (disposed) return;
            if (cache.has(nextId)) continue;
            try {
              await fetchAndBuildModel(nextId);
            } catch {
              // Silent in background; user-initiated switch retries if needed.
            }
          }
        })();
      }, 350);
    };

    const installModel = (id: TapTopDeviceId, model: CachedModel, fromPoster: boolean) => {
      if (activeModel) stage.remove(activeModel.root);
      activeModel = model;
      stage.add(model.root);

      const s = stateRef.current;
      s.displayedDevice = id;
      s.exiting = false;
      s.rawYaw = 0;
      s.rawPitch = 0;
      s.dragYaw = 0;
      s.dragPitch = 0;
      s.dragYawVel = 0;
      s.dragPitchVel = 0;
      s.targetQuat = targetPoseQuaternion(id, s.duoView, s.currentAngle);
      s.currentQuat.copy(s.targetQuat);

      if (model.kind === "duo" && model.setAngle) {
        model.setAngle(s.currentAngle);
        model.setInnerMode?.(s.currentAngle >= 155 ? "flat" : "laptop");
      }

      // When swapping in from a static poster, start at exact rest (scale=1, y=0, twist=0, float=0)
      // so the handoff is invisible, then smoothstep-ramp floating from zero velocity.
      if (fromPoster || reducedMotion) {
        s.enterScale = 1;
        s.enterY = 0;
        s.enterTwist = 0;
        if (fromPoster) floatElapsed = 0;
      } else {
        s.enterScale = 0.88;
        s.enterY = 0.14;
        s.enterTwist = -0.24;
      }

      stage.scale.setScalar(s.enterScale);
      stage.position.set(0, s.enterY, 0);
      stage.quaternion.copy(s.currentQuat);
      currentCamDist = fitCameraDistance();
      camera.position.set(0, 0, currentCamDist);
      camera.lookAt(0, 0, 0);

      // Render frame 0 synchronously so the WebGL buffer is populated before revealing.
      renderer.render(scene, camera);

      setSmoothFade(!fromPoster);
      setCanvasVisible(true);

      if (fromPoster) {
        window.requestAnimationFrame(() => {
          if (disposed || stateRef.current.device !== id) return;
          stateRef.current.onPosterNeeded?.(false);
          if (!notifiedFirstFrame) {
            notifiedFirstFrame = true;
            stateRef.current.onFirstFrame?.();
          }
        });
      } else if (!notifiedFirstFrame) {
        notifiedFirstFrame = true;
        stateRef.current.onFirstFrame?.();
      }

      startBackgroundPreload();
      scheduleFrame();
    };

    const loadAndInstall = async (id: TapTopDeviceId, fromPoster: boolean) => {
      try {
        const built = await fetchAndBuildModel(id);
        if (stateRef.current.device === id && !disposed) {
          installModel(id, built, fromPoster);
        }
      } catch (err) {
        if ((err as Error)?.name === "AbortError" || disposed) return;
        // Leave the matching poster visible if loading fails.
      }
    };

    const switchToDevice = (id: TapTopDeviceId) => {
      const s = stateRef.current;
      if (swapTimer !== null) {
        window.clearTimeout(swapTimer);
        swapTimer = null;
      }

      // Already showing this device (e.g. changing Duo posture): stay live and animate pose.
      if (s.displayedDevice === id && activeModel && !s.exiting) {
        scheduleFrame();
        return;
      }

      // If the target model isn't cached yet, show its pixel-exact poster immediately
      // (zero blank frame) and swap cleanly to WebGL the instant it finishes loading.
      if (!cache.has(id)) {
        s.exiting = false;
        setSmoothFade(false);
        setCanvasVisible(false);
        stateRef.current.onPosterNeeded?.(true);
        void loadAndInstall(id, true);
        return;
      }

      // Target model IS already cached: animate smoothly out and spring the new device in.
      stateRef.current.onPosterNeeded?.(false);
      if (!activeModel || s.displayedDevice === null || reducedMotion) {
        installModel(id, cache.get(id)!, !activeModel);
        return;
      }

      s.exiting = true;
      setSmoothFade(true);
      setCanvasVisible(false);
      scheduleFrame();
      swapTimer = window.setTimeout(() => {
        swapTimer = null;
        if (!disposed && stateRef.current.device === id) {
          const cached = cache.get(id);
          if (cached) installModel(id, cached, false);
        }
      }, TRANSITION_OUT_MS);
    };

    stateRef.current.onPropUpdate = () => {
      switchToDevice(stateRef.current.device);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) {
          lastTime = 0;
          scheduleFrame();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      pageVisible = document.visibilityState === "visible";
      if (pageVisible) {
        lastTime = 0;
        scheduleFrame();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      // Ignore presses on empty canvas margin next to the device so page scrolling never pauses auto-cycle.
      if (!hitsActiveModel(event.clientX, event.clientY)) return;
      const s = stateRef.current;
      s.dragging = true;
      s.movedEnough = false;
      s.startX = event.clientX;
      s.startY = event.clientY;
      s.lastX = event.clientX;
      s.lastY = event.clientY;
      if (event.pointerType === "mouse") {
        canvas.style.cursor = "grabbing";
        try {
          canvas.setPointerCapture(event.pointerId);
        } catch {
          // Ignore if capture is unsupported for this pointer.
        }
      }
      scheduleFrame();
    };

    const onPointerMove = (event: PointerEvent) => {
      const s = stateRef.current;
      if (!s.dragging) {
        if (event.pointerType === "mouse") {
          canvas.style.cursor = hitsActiveModel(event.clientX, event.clientY) ? "grab" : "";
        }
        return;
      }

      const totalDx = event.clientX - s.startX;
      const totalDy = event.clientY - s.startY;

      // On touch, a mostly vertical swipe is a page scroll — abort drag without pausing auto-cycle.
      if (
        !s.movedEnough &&
        event.pointerType !== "mouse" &&
        Math.abs(totalDy) > Math.abs(totalDx) &&
        Math.abs(totalDy) > 8
      ) {
        s.dragging = false;
        s.rawYaw = 0;
        s.rawPitch = 0;
        scheduleFrame();
        return;
      }

      if (!s.movedEnough && Math.hypot(totalDx, totalDy) > 8) {
        s.movedEnough = true;
        s.onInteract?.();
      }

      const dx = event.clientX - s.lastX;
      const dy = event.clientY - s.lastY;
      s.lastX = event.clientX;
      s.lastY = event.clientY;
      if (s.movedEnough) {
        s.rawYaw += dx * 0.0055;
        s.rawPitch += dy * 0.0055;
        scheduleFrame();
      }
    };

    const endDrag = (event: PointerEvent) => {
      const s = stateRef.current;
      if (!s.dragging) return;
      s.dragging = false;
      s.movedEnough = false;
      s.rawYaw = 0;
      s.rawPitch = 0;
      if (event.pointerType === "mouse") {
        canvas.style.cursor = hitsActiveModel(event.clientX, event.clientY) ? "grab" : "";
      }
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      scheduleFrame();
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    resize();
    switchToDevice(stateRef.current.device);

    return () => {
      disposed = true;
      unmountController.abort();
      if (swapTimer !== null) window.clearTimeout(swapTimer);
      if (preloadTimer !== null) window.clearTimeout(preloadTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
      for (const model of cache.values()) model.dispose();
      cache.clear();
      inFlight.clear();
      scene.environment = null;
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-[320px] w-full select-none sm:h-[380px] lg:h-[430px]"
    >
      <canvas
        ref={canvasRef}
        aria-label="Interactive 3D TapTop device preview"
        className={`h-full w-full touch-pan-y ${
          smoothFade ? "transition-opacity duration-200" : ""
        } ${canvasVisible ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
