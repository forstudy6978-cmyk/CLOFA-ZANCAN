import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  BandVariant,
  buildSkeletonWatchModel,
  WatchRig,
} from '../three/WatchModelBuilder';

export type Watch3DSlot = 'hero' | 'configurator' | 'drawer';

const MIN_CONFIG_ZOOM = 0.85;
const MAX_CONFIG_ZOOM = 2.2;
const DEFAULT_CONFIG_YAW = -0.28;
const DEFAULT_CONFIG_PITCH = 0.08;
const DEFAULT_CONFIG_ZOOM = 1.0;

const _pointerVec = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

interface Watch3DContextValue {
  activeSlot: Watch3DSlot;
  bandVariant: BandVariant;
  webglReady: boolean;
  modelReady: boolean;
  fallbackActive: boolean;
  meshCount: number;
  zoomPercent: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  registerSlot: (slot: Watch3DSlot, el: HTMLDivElement | null) => void;
  setHeroScrollProgress: (p: number) => void;
  setReducedMotion: (rm: boolean) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  nudgeRotation: (deltaYaw: number, deltaPitch: number) => void;
}

const Watch3DContext = createContext<Watch3DContextValue | null>(null);

export function useWatch3D(): Watch3DContextValue {
  const ctx = useContext(Watch3DContext);
  if (!ctx) {
    throw new Error('useWatch3D must be used within Watch3DProvider');
  }
  return ctx;
}

interface Watch3DProviderProps {
  activeSlot: Watch3DSlot;
  bandVariant: BandVariant;
  children: React.ReactNode;
}

export const Watch3DProvider: React.FC<Watch3DProviderProps> = ({
  activeSlot,
  bandVariant,
  children,
}) => {
  const activeSlotRef = useRef<Watch3DSlot>(activeSlot);
  const bandVariantRef = useRef<BandVariant>(bandVariant);
  const heroScrollProgressRef = useRef(0);
  const reducedMotionRef = useRef(false);

  const slotsRef = useRef<Record<Watch3DSlot, HTMLDivElement | null>>({
    hero: null,
    configurator: null,
    drawer: null,
  });

  const [slotMountTick, setSlotMountTick] = useState(0);
  const [webglReady, setWebglReady] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [meshCount, setMeshCount] = useState(0);
  const [zoomPercent, setZoomPercent] = useState(100);

  // Mutable scene/control refs shared by the single Three.js instance & loop
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const watchRigRef = useRef<WatchRig | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const isVisibleRef = useRef(true);
  const aspectRef = useRef(1);
  const stageHeightRef = useRef(500);

  // Camera & rotation state per slot
  const heroDragYawRef = useRef(0);
  const heroDragPitchRef = useRef(0);
  const targetHeroDragYawRef = useRef(0);
  const targetHeroDragPitchRef = useRef(0);

  const configYawRef = useRef(DEFAULT_CONFIG_YAW);
  const configPitchRef = useRef(DEFAULT_CONFIG_PITCH);
  const configZoomRef = useRef(DEFAULT_CONFIG_ZOOM);
  const targetConfigYawRef = useRef(DEFAULT_CONFIG_YAW);
  const targetConfigPitchRef = useRef(DEFAULT_CONFIG_PITCH);
  const targetConfigZoomRef = useRef(DEFAULT_CONFIG_ZOOM);

  const drawerYawRef = useRef(-0.24);
  const drawerPitchRef = useRef(0.06);
  const targetDrawerYawRef = useRef(-0.24);
  const targetDrawerPitchRef = useRef(0.06);

  activeSlotRef.current = activeSlot;
  bandVariantRef.current = bandVariant;

  const updateZoomState = useCallback((nextZoom: number) => {
    const clamped = THREE.MathUtils.clamp(nextZoom, MIN_CONFIG_ZOOM, MAX_CONFIG_ZOOM);
    targetConfigZoomRef.current = clamped;
    setZoomPercent(Math.round(clamped * 100));
    requestRenderRef.current();
  }, []);

  const zoomIn = useCallback(() => {
    updateZoomState(targetConfigZoomRef.current + 0.2);
  }, [updateZoomState]);

  const zoomOut = useCallback(() => {
    updateZoomState(targetConfigZoomRef.current - 0.2);
  }, [updateZoomState]);

  const resetView = useCallback(() => {
    targetConfigYawRef.current = DEFAULT_CONFIG_YAW;
    targetConfigPitchRef.current = DEFAULT_CONFIG_PITCH;
    updateZoomState(DEFAULT_CONFIG_ZOOM);
  }, [updateZoomState]);

  const nudgeRotation = useCallback((deltaYaw: number, deltaPitch: number) => {
    targetConfigYawRef.current += deltaYaw;
    targetConfigPitchRef.current = THREE.MathUtils.clamp(
      targetConfigPitchRef.current + deltaPitch,
      -1.15,
      1.15
    );
    requestRenderRef.current();
  }, []);

  const setHeroScrollProgress = useCallback((p: number) => {
    if (Math.abs(heroScrollProgressRef.current - p) > 0.0002) {
      heroScrollProgressRef.current = p;
      if (activeSlotRef.current === 'hero') {
        requestRenderRef.current();
      }
    }
  }, []);

  const setReducedMotion = useCallback((rm: boolean) => {
    if (reducedMotionRef.current !== rm) {
      reducedMotionRef.current = rm;
      requestRenderRef.current();
    }
  }, []);

  const registerSlot = useCallback((slot: Watch3DSlot, el: HTMLDivElement | null) => {
    if (slotsRef.current[slot] !== el) {
      slotsRef.current[slot] = el;
      setSlotMountTick((t) => t + 1);
    }
  }, []);

  // Initialize single Three.js WebGL scene, WatchRig, and on-demand paced loop once
  useEffect(() => {
    if (!hasWebGLSupport()) {
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0.04, 6.2);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setClearColor(0x000000, 0);
    rendererRef.current = renderer;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction =
      activeSlotRef.current === 'configurator' ? 'none' : 'pan-y';
    setWebglReady(true);

    // Studio environment reflections (mandatory for brushed metals & sapphire glass)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Restrained studio 3-point lighting + softbox strip + champagne catchlight
    const hemiLight = new THREE.HemisphereLight(0xf6efe6, 0x12100e, 0.52);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0dc, 1.72);
    keyLight.position.set(3.4, 4.2, 5.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd8e2f0, 0.9);
    rimLight.position.set(-4.2, 2.4, -3.4);
    scene.add(rimLight);

    const bronzeAccent = new THREE.PointLight(0xc7a77b, 0.9, 6, 2);
    bronzeAccent.position.set(1.2, -0.6, 2.2);
    scene.add(bronzeAccent);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxLight = new THREE.RectAreaLight(0xfff2df, 2.4, 2.8, 1.4);
      softboxLight.position.set(-2.4, 2.8, 4.6);
      softboxLight.lookAt(0, 0, 0);
      scene.add(softboxLight);
    }

    const watchPivot = new THREE.Group();
    scene.add(watchPivot);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    let watchRig: WatchRig | null = null;
    try {
      watchRig = buildSkeletonWatchModel(
        maxAnisotropy,
        isSoftwareGl,
        bandVariantRef.current
      );
      watchRigRef.current = watchRig;
      watchRig.root.position.set(0, 0.04, 0);
      watchRig.root.scale.setScalar(0.84);
      watchPivot.add(watchRig.root);
      setMeshCount(watchRig.meshCount);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      setModelReady(true);
    } catch {
      setFallbackActive(true);
      envTarget.dispose();
      renderer.dispose();
      return;
    }

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const clock = new THREE.Clock();
    let currentRotY = -0.22;
    let currentRotX = 0.08;
    let currentCamZ = 6.2;
    let prevScrollP = heroScrollProgressRef.current;
    let prevHoverX = 0;
    let prevRotY = currentRotY;
    let hasRenderedOnce = false;
    let isDragging = false;
    let pointerActive = false;

    const stepAndRender = () => {
      if (disposed || !watchRig) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const slot = activeSlotRef.current;
      const isReduced = reducedMotionRef.current;
      const dampFactor = isSoftwareGl || isReduced ? 60 : 8.5;

      let targetRotY = -0.22;
      let targetRotX = 0.08;
      let targetCamZ = 6.2;

      if (slot === 'configurator') {
        if (isReduced || isSoftwareGl) {
          configYawRef.current = targetConfigYawRef.current;
          configPitchRef.current = targetConfigPitchRef.current;
          configZoomRef.current = targetConfigZoomRef.current;
        } else {
          configYawRef.current = THREE.MathUtils.damp(
            configYawRef.current,
            targetConfigYawRef.current,
            dampFactor,
            delta
          );
          configPitchRef.current = THREE.MathUtils.damp(
            configPitchRef.current,
            targetConfigPitchRef.current,
            dampFactor,
            delta
          );
          configZoomRef.current = THREE.MathUtils.damp(
            configZoomRef.current,
            targetConfigZoomRef.current,
            dampFactor,
            delta
          );
        }
        const isCompactMobile = stageHeightRef.current < 400 || aspectRef.current < 0.95;
        const baseZ =
          aspectRef.current < 0.85
            ? 6.35
            : isCompactMobile
              ? 5.95
              : 5.5;
        targetRotY = configYawRef.current;
        targetRotX = configPitchRef.current;
        targetCamZ = baseZ / configZoomRef.current;
      } else if (slot === 'drawer') {
        if (isReduced || isSoftwareGl) {
          drawerYawRef.current = targetDrawerYawRef.current;
          drawerPitchRef.current = targetDrawerPitchRef.current;
        } else {
          drawerYawRef.current = THREE.MathUtils.damp(
            drawerYawRef.current,
            targetDrawerYawRef.current,
            dampFactor,
            delta
          );
          drawerPitchRef.current = THREE.MathUtils.damp(
            drawerPitchRef.current,
            targetDrawerPitchRef.current,
            dampFactor,
            delta
          );
        }
        targetRotY = drawerYawRef.current;
        targetRotX = drawerPitchRef.current;
        targetCamZ = 5.45;
      } else {
        const p = heroScrollProgressRef.current;
        if (isReduced || isSoftwareGl) {
          heroDragYawRef.current = targetHeroDragYawRef.current;
          heroDragPitchRef.current = targetHeroDragPitchRef.current;
        } else {
          heroDragYawRef.current = THREE.MathUtils.damp(
            heroDragYawRef.current,
            targetHeroDragYawRef.current,
            7,
            delta
          );
          heroDragPitchRef.current = THREE.MathUtils.damp(
            heroDragPitchRef.current,
            targetHeroDragPitchRef.current,
            7,
            delta
          );
        }

        const hoverYaw =
          isReduced || isDragging || !pointerActive ? 0 : _pointerVec.x * 0.14;
        const hoverPitch =
          isReduced || isDragging || !pointerActive ? 0 : -_pointerVec.y * 0.08;

        const scrollYaw = isReduced ? -0.22 : -0.22 + p * 0.56;
        const scrollPitch = isReduced ? 0.08 : 0.08 - p * 0.16;
        targetCamZ = isReduced ? 6.2 : 6.2 - p * 1.15;
        targetRotY = scrollYaw + hoverYaw + heroDragYawRef.current;
        targetRotX = scrollPitch + hoverPitch + heroDragPitchRef.current;

        const scrollDelta = p - prevScrollP;
        const hoverDelta = hoverYaw - prevHoverX;
        prevScrollP = p;
        prevHoverX = hoverYaw;

        if (!isReduced) {
          const motionDrive = scrollDelta * 2.4 + hoverDelta * 0.65;
          if (Math.abs(motionDrive) > 0.0001) {
            for (const item of watchRig.animated.gears) {
              item.mesh.rotation.z += motionDrive * item.speed;
            }
            watchRig.animated.escapementWheel.rotation.z += motionDrive * 1.4;
            watchRig.animated.balanceWheel.rotation.z =
              Math.sin((p * 10 + heroDragYawRef.current * 2) * Math.PI) * 0.34;
            watchRig.animated.secondHand.rotation.z -= Math.abs(scrollDelta) * 0.45;
          }
          watchRig.animated.rotor.rotation.z = THREE.MathUtils.damp(
            watchRig.animated.rotor.rotation.z,
            p * 0.65 + heroDragYawRef.current * 0.45,
            4.5,
            delta
          );
        }
      }

      if (isReduced || isSoftwareGl) {
        currentRotY = targetRotY;
        currentRotX = targetRotX;
        currentCamZ = targetCamZ;
      } else {
        currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 7.5, delta);
        currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, 7.5, delta);
        currentCamZ = THREE.MathUtils.damp(currentCamZ, targetCamZ, 7.5, delta);
      }

      // Couple subtle internal gear train rotation to configurator/drawer yaw drag
      const yawDelta = currentRotY - prevRotY;
      prevRotY = currentRotY;
      if (!isReduced && slot !== 'hero' && Math.abs(yawDelta) > 0.0002) {
        for (const item of watchRig.animated.gears) {
          item.mesh.rotation.z += yawDelta * item.speed * 0.4;
        }
        watchRig.animated.escapementWheel.rotation.z += yawDelta * 0.65;
        watchRig.animated.balanceWheel.rotation.z =
          Math.sin(currentRotY * 3.2) * 0.32;
        watchRig.animated.rotor.rotation.z = THREE.MathUtils.damp(
          watchRig.animated.rotor.rotation.z,
          currentRotY * 0.55,
          5.0,
          delta
        );
      }

      const isCompactConfig =
        slot === 'configurator' &&
        (stageHeightRef.current < 400 || aspectRef.current < 0.95);
      watchPivot.position.y = isCompactConfig ? 0.16 : 0;
      watchPivot.rotation.y = currentRotY;
      watchPivot.rotation.x = currentRotX;
      camera.position.z = currentCamZ;

      renderer.render(scene, camera);
      hasRenderedOnce = true;

      // Determine if damped transitions still need settling frames
      const stillSettling =
        !isReduced &&
        !isSoftwareGl &&
        (Math.abs(currentRotY - targetRotY) > 0.0004 ||
          Math.abs(currentRotX - targetRotX) > 0.0004 ||
          Math.abs(currentCamZ - targetCamZ) > 0.0005 ||
          (slot === 'configurator' &&
            (Math.abs(configYawRef.current - targetConfigYawRef.current) > 0.0004 ||
              Math.abs(configPitchRef.current - targetConfigPitchRef.current) > 0.0004 ||
              Math.abs(configZoomRef.current - targetConfigZoomRef.current) > 0.0004)));

      if (stillSettling && (isVisibleRef.current || !hasRenderedOnce)) {
        renderDirty = true;
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (!isVisibleRef.current && hasRenderedOnce) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        stepAndRender();
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };
    requestRenderRef.current = requestRender;

    // Pointer + Multi-Touch Pinch Interaction on the single WebGL canvas
    let pointerDownX = 0;
    let pointerDownY = 0;
    let prevPinchDist: number | null = null;
    const activePointers = new Map<number, { x: number; y: number }>();

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };

    const handlePointerDown = (e: PointerEvent) => {
      e.stopPropagation();
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      pointerActive = true;

      try {
        canvas.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore if capture is unsupported
      }

      if (activePointers.size === 2 && activeSlotRef.current === 'configurator') {
        isDragging = false;
        prevPinchDist = getPinchDistance();
      } else if (activePointers.size === 1) {
        isDragging = true;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
      }
      requestRender();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      pointerActive = true;

      const rect = canvas.getBoundingClientRect();
      _pointerVec.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointerVec.y = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);

      const slot = activeSlotRef.current;

      if (slot === 'configurator' && activePointers.size === 2) {
        e.stopPropagation();
        const currDist = getPinchDistance();
        if (currDist && prevPinchDist && prevPinchDist > 4) {
          const scale = currDist / prevPinchDist;
          updateZoomState(targetConfigZoomRef.current * scale);
        }
        prevPinchDist = currDist;
        return;
      }

      if (isDragging) {
        e.stopPropagation();
        const dx = e.clientX - pointerDownX;
        const dy = e.clientY - pointerDownY;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;

        if (slot === 'configurator') {
          targetConfigYawRef.current += dx * 0.0095;
          targetConfigPitchRef.current = THREE.MathUtils.clamp(
            targetConfigPitchRef.current + dy * 0.007,
            -1.15,
            1.15
          );
        } else if (slot === 'drawer') {
          targetDrawerYawRef.current += dx * 0.0085;
          targetDrawerPitchRef.current = THREE.MathUtils.clamp(
            targetDrawerPitchRef.current + dy * 0.0055,
            -0.55,
            0.55
          );
        } else {
          targetHeroDragYawRef.current += dx * 0.008;
          targetHeroDragPitchRef.current = THREE.MathUtils.clamp(
            targetHeroDragPitchRef.current + dy * 0.0055,
            -0.44,
            0.44
          );
        }
        requestRender();
      } else if (slot === 'hero' && !reducedMotionRef.current) {
        requestRender();
      }
    };

    const handlePointerUpOrCancel = (e: PointerEvent) => {
      e.stopPropagation();
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) {
        prevPinchDist = null;
      }
      if (activePointers.size === 0) {
        isDragging = false;
      } else if (activePointers.size === 1) {
        const remaining = Array.from(activePointers.values())[0];
        pointerDownX = remaining.x;
        pointerDownY = remaining.y;
        isDragging = true;
      }
      try {
        if (canvas.hasPointerCapture?.(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    };

    const handlePointerLeave = () => {
      if (activePointers.size === 0) {
        isDragging = false;
        pointerActive = false;
        _pointerVec.set(0, 0);
        if (activeSlotRef.current === 'hero') {
          requestRender();
        }
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (activeSlotRef.current !== 'configurator') return;
      e.preventDefault();
      e.stopPropagation();
      const delta = -Math.sign(e.deltaY) * 0.12;
      updateZoomState(targetConfigZoomRef.current + delta);
    };

    const handleCanvasClick = (e: MouseEvent) => {
      // Never propagate clicks from the 3D canvas to avoid accidental drawer openings
      e.stopPropagation();
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const handleContextRestored = () => {
      setFallbackActive(false);
      requestRender();
    };

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUpOrCancel);
    canvas.addEventListener('pointercancel', handlePointerUpOrCancel);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('wheel', handleWheel, { passive: false });
    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    return () => {
      disposed = true;
      watchRigRef.current = null;
      rendererRef.current = null;
      cameraRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUpOrCancel);
      canvas.removeEventListener('pointercancel', handlePointerUpOrCancel);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('wheel', handleWheel);
      canvas.removeEventListener('click', handleCanvasClick);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      watchRig?.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, [updateZoomState]);

  // Synchronize band variant changes on the existing WatchRig without rebuilding WebGL
  useEffect(() => {
    if (watchRigRef.current) {
      watchRigRef.current.setBandVariant(bandVariant);
      requestRenderRef.current();
    }
  }, [bandVariant]);

  // Move the single WebGL canvas cleanly to whichever slot currently owns it
  useEffect(() => {
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    const targetEl = slotsRef.current[activeSlot];
    if (!renderer || !camera || !targetEl) return;

    const canvas = renderer.domElement;
    if (canvas.parentNode !== targetEl) {
      targetEl.appendChild(canvas);
    }
    canvas.style.touchAction = activeSlot === 'configurator' ? 'none' : 'pan-y';

    // Reset configurator camera gently to clean 3/4 view when opening configurator
    if (activeSlot === 'configurator') {
      targetConfigYawRef.current = DEFAULT_CONFIG_YAW;
      targetConfigPitchRef.current = DEFAULT_CONFIG_PITCH;
      targetConfigZoomRef.current = DEFAULT_CONFIG_ZOOM;
      setZoomPercent(100);
    }

    const syncSize = () => {
      const nextW = Math.max(targetEl.clientWidth, 240);
      const nextH = Math.max(targetEl.clientHeight, 220);
      const nextAspect = nextW / nextH;
      aspectRef.current = nextAspect;
      stageHeightRef.current = nextH;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRenderRef.current();
    };

    syncSize();

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(targetEl);

    let intersectionObserver: IntersectionObserver | null = null;
    if (activeSlot === 'hero') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          isVisibleRef.current = visible;
          if (visible) {
            requestRenderRef.current();
          }
        },
        { rootMargin: '250px 0px' }
      );
      intersectionObserver.observe(targetEl);
    } else {
      isVisibleRef.current = true;
      requestRenderRef.current();
    }

    window.addEventListener('resize', syncSize);
    return () => {
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, [activeSlot, slotMountTick, webglReady]);

  const contextValue = useMemo<Watch3DContextValue>(
    () => ({
      activeSlot,
      bandVariant,
      webglReady,
      modelReady,
      fallbackActive,
      meshCount,
      zoomPercent,
      canZoomIn: zoomPercent < Math.round(MAX_CONFIG_ZOOM * 100),
      canZoomOut: zoomPercent > Math.round(MIN_CONFIG_ZOOM * 100),
      registerSlot,
      setHeroScrollProgress,
      setReducedMotion,
      zoomIn,
      zoomOut,
      resetView,
      nudgeRotation,
    }),
    [
      activeSlot,
      bandVariant,
      webglReady,
      modelReady,
      fallbackActive,
      meshCount,
      zoomPercent,
      registerSlot,
      setHeroScrollProgress,
      setReducedMotion,
      zoomIn,
      zoomOut,
      resetView,
      nudgeRotation,
    ]
  );

  return (
    <Watch3DContext.Provider value={contextValue}>
      {children}
    </Watch3DContext.Provider>
  );
};

interface Watch3DViewportProps {
  slot: Watch3DSlot;
  posterUrl: string;
  alt: string;
  interactiveHint?: boolean;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  tabIndex?: number;
  className?: string;
}

export const Watch3DViewport: React.FC<Watch3DViewportProps> = ({
  slot,
  posterUrl,
  alt,
  interactiveHint = false,
  onKeyDown,
  tabIndex,
  className = '',
}) => {
  const {
    activeSlot,
    bandVariant,
    webglReady,
    modelReady,
    fallbackActive,
    meshCount,
    registerSlot,
  } = useWatch3D();

  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    registerSlot(slot, mountRef.current);
    return () => {
      registerSlot(slot, null);
    };
  }, [slot, registerSlot]);

  const isOwningCanvas = activeSlot === slot;
  const showCanvas = isOwningCanvas && !fallbackActive && webglReady && modelReady;
  const showPoster = !showCanvas;
  const showLoadingLabel = isOwningCanvas && !fallbackActive && (!webglReady || !modelReady);

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center outline-none ${className}`}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
      role={interactiveHint ? 'region' : undefined}
      aria-label={alt}
      data-3d-slot={slot}
      data-3d-active={isOwningCanvas ? 'true' : 'false'}
      data-3d-ready={modelReady ? 'true' : 'false'}
      data-3d-meshes={meshCount}
      data-3d-fallback={fallbackActive ? 'true' : 'false'}
      data-band-variant={bandVariant}
    >
      {/* Fallback Poster / Loading Layer */}
      <div
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300 ${
          showPoster ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src={posterUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          className="h-[74%] w-auto object-contain"
        />
        {showLoadingLabel && (
          <p className="font-ui mt-3 text-xs tracking-[0.12em] uppercase text-neutral-300">
            Preparing 3D studio…
          </p>
        )}
        {fallbackActive && (
          <p className="font-ui mt-3 max-w-xs px-4 text-center text-xs leading-relaxed text-neutral-300">
            {bandVariant === 'steel'
              ? '3D WebGL view is unavailable on this device; showing studio photography of the default woven strap.'
              : '3D WebGL view is unavailable on this device; showing studio photography.'}
          </p>
        )}
      </div>

      {/* Shared WebGL Canvas Mount Container (never triggers parent clicks) */}
      <div
        ref={mountRef}
        onClick={(e) => e.stopPropagation()}
        className={`h-full w-full ${
          slot === 'configurator'
            ? 'cursor-grab active:cursor-grabbing touch-none'
            : 'cursor-grab active:cursor-grabbing'
        } transition-opacity duration-300 ${showCanvas ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />
    </div>
  );
};
