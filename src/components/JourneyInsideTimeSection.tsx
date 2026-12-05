import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  BandVariant,
  buildSkeletonWatchModel,
  WatchRig,
} from '../three/WatchModelBuilder';

interface JourneyInsideTimeSectionProps {
  posterUrl: string;
  bandVariant: BandVariant;
  paused?: boolean;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const smoothstep01 = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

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

interface CameraState {
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  fov: number;
  rotX: number;
  rotY: number;
  crystalOpacity: number;
  sweepX: number;
  sweepY: number;
  sweepIntensity: number;
  dofOpacity: number;
}

function evaluateJourneyCamera(p: number, baseCrystalOpacity: number): CameraState {
  const c = clamp01(p);

  // Beat 1 (0.00 -> 0.18): Complete watch centered, smoothly enlarging toward dial
  if (c < 0.18) {
    const t = smoothstep01(c / 0.18);
    return {
      camX: 0,
      camY: lerp(0.04, 0.03, t),
      camZ: lerp(6.15, 2.75, t),
      lookX: 0,
      lookY: lerp(0.04, 0.02, t),
      lookZ: 0,
      fov: 32,
      rotX: lerp(0.03, 0.02, t),
      rotY: 0,
      crystalOpacity: baseCrystalOpacity,
      sweepX: -2.2,
      sweepY: 1.5,
      sweepIntensity: 0,
      dofOpacity: 0,
    };
  }

  // Beat 2 (0.18 -> 0.42): Move toward sapphire crystal & focus inside openworked dial
  if (c < 0.42) {
    const t = smoothstep01((c - 0.18) / 0.24);
    const crystalFade = smoothstep01((c - 0.24) / 0.15);
    return {
      camX: lerp(0, -0.035, t),
      camY: lerp(0.03, -0.085, t),
      camZ: lerp(2.75, 0.56, t),
      lookX: lerp(0, 0.01, t),
      lookY: lerp(0.02, -0.075, t),
      lookZ: lerp(0, 0.03, t),
      fov: lerp(32, 28, t),
      rotX: lerp(0.02, 0.07, t),
      rotY: lerp(0, 0.05, t),
      crystalOpacity: lerp(baseCrystalOpacity, 0.018, crystalFade),
      sweepX: lerp(-2.2, -1.2, t),
      sweepY: lerp(1.5, 1.1, t),
      sweepIntensity: smoothstep01((c - 0.32) / 0.1) * 1.1,
      dofOpacity: smoothstep01((c - 0.32) / 0.1) * 0.46,
    };
  }

  // Beat 3 (0.42 -> 0.66): Macro dwell across gears & balance cage with soft warm highlight sweep
  if (c < 0.66) {
    const t = smoothstep01((c - 0.42) / 0.24);
    const arcZ = 0.56 - Math.sin(t * Math.PI) * 0.055;
    const bell = Math.sin(t * Math.PI);
    return {
      camX: lerp(-0.035, 0.04, t),
      camY: lerp(-0.085, -0.105, t),
      camZ: arcZ,
      lookX: lerp(0.01, -0.01, t),
      lookY: lerp(-0.075, -0.09, t),
      lookZ: 0.03,
      fov: 28,
      rotX: lerp(0.07, 0.05, t),
      rotY: lerp(0.05, -0.05, t),
      crystalOpacity: 0.018,
      sweepX: lerp(-1.2, 2.1, t),
      sweepY: lerp(1.1, -0.4, t),
      sweepIntensity: 1.1 + bell * 0.65,
      dofOpacity: 0.46 + bell * 0.14,
    };
  }

  // Beat 4 (0.66 -> 0.85): Pull cleanly back out through the dial plane
  if (c < 0.85) {
    const t = smoothstep01((c - 0.66) / 0.19);
    const crystalReturn = smoothstep01((c - 0.68) / 0.14);
    return {
      camX: lerp(0.04, 0, t),
      camY: lerp(-0.105, 0.03, t),
      camZ: lerp(0.56, 3.85, t),
      lookX: lerp(-0.01, 0, t),
      lookY: lerp(-0.09, 0.03, t),
      lookZ: lerp(0.03, 0, t),
      fov: lerp(28, 32, t),
      rotX: lerp(0.05, -0.05, t),
      rotY: lerp(-0.05, 0.22, t),
      crystalOpacity: lerp(0.018, baseCrystalOpacity, crystalReturn),
      sweepX: lerp(2.1, 2.5, t),
      sweepY: lerp(-0.4, -0.6, t),
      sweepIntensity: lerp(1.1, 0, smoothstep01((c - 0.66) / 0.1)),
      dofOpacity: lerp(0.46, 0, smoothstep01((c - 0.66) / 0.1)),
    };
  }

  // Beat 5 (0.85 -> 1.00): Settle cleanly on complete watch in refined three-quarter view
  const t = smoothstep01((c - 0.85) / 0.15);
  return {
    camX: 0,
    camY: lerp(0.03, 0.04, t),
    camZ: lerp(3.85, 5.75, t),
    lookX: 0,
    lookY: lerp(0.03, 0.04, t),
    lookZ: 0,
    fov: 32,
    rotX: lerp(-0.05, -0.12, t),
    rotY: lerp(0.22, 0.46, t),
    crystalOpacity: baseCrystalOpacity,
    sweepX: 2.5,
    sweepY: -0.6,
    sweepIntensity: 0,
    dofOpacity: 0,
  };
}

interface JourneyCaption {
  id: string;
  eyebrow: string;
  headline: string;
  accent: string;
  body: string;
  range: readonly [number, number];
}

const JOURNEY_CAPTIONS: JourneyCaption[] = [
  {
    id: 'complete',
    eyebrow: '01 · Full Silhouette',
    headline: 'Centered in',
    accent: 'rose gold.',
    body: 'The complete chronograph framed straight-on before the lens closes in.',
    range: [0, 0.22],
  },
  {
    id: 'approach',
    eyebrow: '02 · Crystal Plane',
    headline: 'Across the',
    accent: 'openworked dial.',
    body: 'Focusing beyond the sapphire surface onto the suspended bridge lattice.',
    range: [0.22, 0.44],
  },
  {
    id: 'macro',
    eyebrow: '03 · Mechanical Core',
    headline: 'Every wheel',
    accent: 'in quiet order.',
    body: 'Toothed spoked gears, coiled mainspring, and 6-o’clock balance cage in warm relief.',
    range: [0.44, 0.68],
  },
  {
    id: 'return',
    eyebrow: '04 · Three-Quarter Return',
    headline: 'Restored to',
    accent: 'measured form.',
    body: 'Pulling back from the caliber to a sculpted three-quarter profile.',
    range: [0.68, 1.01],
  },
];

function computeCaptionOpacity(p: number, start: number, end: number): number {
  const span = 0.055;
  if (p < start || p > end) return 0;
  if (start === 0 && p < end - span) return 1;
  if (end > 1 && p > start + span) return 1;
  if (p < start + span) return smoothstep01((p - start) / span);
  if (p > end - span) return 1 - smoothstep01((p - (end - span)) / span);
  return 1;
}

export const JourneyInsideTimeSection: React.FC<JourneyInsideTimeSectionProps> = ({
  posterUrl,
  bandVariant,
  paused = false,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const dofVignetteRef = useRef<HTMLDivElement | null>(null);

  const targetProgressRef = useRef(0);
  const smoothedProgressRef = useRef(0);
  const bandVariantRef = useRef<BandVariant>(bandVariant);
  const watchRigRef = useRef<WatchRig | null>(null);
  const isVisibleRef = useRef(false);
  const pausedRef = useRef(paused);

  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);

  bandVariantRef.current = bandVariant;
  pausedRef.current = paused;

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 767px)');

    setReducedMotion(mqReduced.matches);
    setIsMobile(mqMobile.matches);

    const onReducedChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    const onMobileChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);

    mqReduced.addEventListener('change', onReducedChange);
    mqMobile.addEventListener('change', onMobileChange);
    return () => {
      mqReduced.removeEventListener('change', onReducedChange);
      mqMobile.removeEventListener('change', onMobileChange);
    };
  }, []);

  useEffect(() => {
    watchRigRef.current?.setBandVariant(bandVariant);
  }, [bandVariant]);

  const useSimplifiedView = reducedMotion || isMobile;

  // Scroll tracking (active for pinned desktop mode)
  useEffect(() => {
    if (useSimplifiedView) {
      targetProgressRef.current = 0.52;
      smoothedProgressRef.current = 0.52;
      setProgress(0.52);
      return;
    }

    let rafId = 0;

    const updateTarget = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
      const nextP = clamp01(-rect.top / scrollable);
      targetProgressRef.current = nextP;
      setProgress(nextP);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateTarget);
    };

    updateTarget();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [useSimplifiedView]);

  // Real-time Three.js scene reusing the existing WatchModelBuilder geometry & materials
  useEffect(() => {
    const mount = mountRef.current;
    const section = sectionRef.current;
    if (!mount || !section || !hasWebGLSupport()) {
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;

    const scene = new THREE.Scene();

    const width = Math.max(mount.clientWidth, 280);
    const height = Math.max(mount.clientHeight, 280);
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.03, 40);
    camera.position.set(0, 0.04, 6.15);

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
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    mount.appendChild(canvas);
    setWebglReady(true);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Matching restrained studio lighting + mobile warm highlight light for macro sweep
    const hemiLight = new THREE.HemisphereLight(0xf6efe6, 0x12100e, 0.52);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0dc, 1.7);
    keyLight.position.set(3.2, 4.0, 5.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd8e2f0, 0.9);
    rimLight.position.set(-4.2, 2.4, -3.4);
    scene.add(rimLight);

    const macroBronzeFill = new THREE.PointLight(0xc7a77b, 0.95, 4.8, 2);
    macroBronzeFill.position.set(0.65, -0.4, 1.35);
    scene.add(macroBronzeFill);

    const warmSweepLight = new THREE.DirectionalLight(0xffdcb4, 0);
    warmSweepLight.position.set(-2.2, 1.5, 2.5);
    scene.add(warmSweepLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxLight = new THREE.RectAreaLight(0xfff2df, 2.2, 2.6, 1.3);
      softboxLight.position.set(-2.2, 2.6, 4.4);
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

    // Record baseline rotations for strictly reversible scroll-driven gear motion
    const baseGearRotZ = watchRig.animated.gears.map((g) => g.mesh.rotation.z);
    const baseEscapementZ = watchRig.animated.escapementWheel.rotation.z;
    const baseSecondZ = watchRig.animated.secondHand.rotation.z;
    const baseMinuteZ = watchRig.animated.minuteHand.rotation.z;
    const baseCrystalOpacity = watchRig.materials.crystal.opacity;

    const handleResize = () => {
      if (!mount || disposed) return;
      const nextW = Math.max(mount.clientWidth, 260);
      const nextH = Math.max(mount.clientHeight, 260);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    const handleContextRestored = () => {
      setFallbackActive(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: '250px 0px' }
    );
    intersectionObserver.observe(section);

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          timeoutId = window.setTimeout(cb, 90);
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
            timeoutId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 90);
          }
        };
        timeoutId = window.setTimeout(poll, 5);
      } catch {
        timeoutId = window.setTimeout(cb, 90);
      }
    };

    const clock = new THREE.Clock();
    const lookTarget = new THREE.Vector3();
    let hasRenderedOnce = false;

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const shouldRender = (!pausedRef.current && isVisibleRef.current) || !hasRenderedOnce;

      if (shouldRender && watchRig) {
        if (useSimplifiedView) {
          smoothedProgressRef.current = 0.52;
        } else {
          smoothedProgressRef.current = THREE.MathUtils.damp(
            smoothedProgressRef.current,
            targetProgressRef.current,
            6.5,
            delta
          );
        }

        const p = useSimplifiedView ? 0.94 : smoothedProgressRef.current;
        const camState = evaluateJourneyCamera(p, baseCrystalOpacity);

        camera.position.set(camState.camX, camState.camY, camState.camZ);
        if (Math.abs(camera.fov - camState.fov) > 0.05) {
          camera.fov = camState.fov;
          camera.updateProjectionMatrix();
        }
        lookTarget.set(camState.lookX, camState.lookY, camState.lookZ);
        camera.lookAt(lookTarget);

        watchPivot.rotation.set(camState.rotX, camState.rotY, 0);
        watchRig.materials.crystal.opacity = camState.crystalOpacity;

        // Warm directional highlight gliding smoothly across dial metal during macro pass
        warmSweepLight.position.set(camState.sweepX, camState.sweepY, 2.5);
        warmSweepLight.intensity = camState.sweepIntensity;

        if (dofVignetteRef.current) {
          dofVignetteRef.current.style.opacity = camState.dofOpacity.toFixed(3);
        }

        // Scroll-linked gear train + subtle living 4 Hz balance wheel escapement beat
        if (!reducedMotion) {
          const elapsed = clock.elapsedTime;
          const travel = smoothedProgressRef.current;
          watchRig.animated.gears.forEach((item, idx) => {
            item.mesh.rotation.z =
              baseGearRotZ[idx] + travel * item.speed * Math.PI * 1.6 + elapsed * item.speed * 0.16;
          });
          watchRig.animated.escapementWheel.rotation.z =
            baseEscapementZ + travel * 5.2 + elapsed * 0.45;
          watchRig.animated.balanceWheel.rotation.z =
            Math.sin(travel * Math.PI * 14 + elapsed * 8.4) * 0.36;
          watchRig.animated.secondHand.rotation.z =
            baseSecondZ - travel * 0.65 - elapsed * 0.06;
          watchRig.animated.minuteHand.rotation.z = baseMinuteZ - travel * 0.06;
          watchRig.animated.rotor.rotation.z = Math.sin(travel * Math.PI) * 0.25;
        }

        renderer.render(scene, camera);
        hasRenderedOnce = true;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      watchRigRef.current = null;
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      watchRig?.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === mount) {
        mount.removeChild(canvas);
      }
    };
  }, [reducedMotion, useSimplifiedView]);

  const showPoster = fallbackActive || !webglReady || !modelReady;

  // Non-pinned simplified view for mobile & reduced-motion users
  if (useSimplifiedView) {
    return (
      <section
        id="journey-inside-time"
        ref={sectionRef}
        aria-labelledby="journey-heading"
        className="w-full border-t border-[#EAE2D5]/[0.08] bg-[#080807] text-[#EAE2D5]"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-6 px-5 py-14 sm:px-10 sm:py-16 md:grid-cols-12 md:py-20 lg:px-14">
          <div className="md:col-span-5">
            <p className="font-brand text-[11px] font-normal uppercase tracking-[0.24em] text-[#C7A77B]">
              Journey Inside Time
            </p>
            <h3
              id="journey-heading"
              className="font-editorial mt-2.5 sm:mt-3 text-[1.95rem] sm:text-4xl font-normal leading-[1.06] text-[#EAE2D5]"
            >
              Inside the{' '}
              <em className="italic text-[#C7A77B]">openworked caliber.</em>
            </h3>
            <p className="font-ui mt-3 sm:mt-4 max-w-[42ch] text-[15px] leading-relaxed text-[#88827B]">
              Presented in a three-quarter perspective linking the stepped rose-gold case, openworked skeleton bridges, toothed gear train, and 6-o’clock balance cage.
            </p>
          </div>

          <div className="md:col-span-7">
            <div className="relative h-[280px] sm:h-[380px] w-full overflow-hidden">
              <div
                className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
                  showPoster ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <img
                  src={posterUrl}
                  alt="CLOFA ZANCAN openworked skeleton chronograph"
                  referrerPolicy="no-referrer"
                  className="h-[78%] w-auto object-contain"
                />
              </div>
              {!fallbackActive && (
                <div
                  ref={mountRef}
                  role="img"
                  aria-label="Three-quarter 3D study of the CLOFA ZANCAN skeleton chronograph"
                  className={`h-full w-full transition-opacity duration-500 ${
                    modelReady ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_85%_at_50%_50%,rgba(8,8,7,0)_58%,#080807_100%)]"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Desktop Full-Screen Pinned Scroll-Driven 3D Journey
  const activeChapterIdx = JOURNEY_CAPTIONS.findIndex(
    (c) => progress >= c.range[0] && progress < c.range[1]
  );
  const currentIdx =
    activeChapterIdx === -1 ? JOURNEY_CAPTIONS.length - 1 : activeChapterIdx;

  return (
    <section
      id="journey-inside-time"
      ref={sectionRef}
      aria-labelledby="journey-heading"
      data-scroll-section="journey-inside-time"
      className="relative w-full border-t border-[#EAE2D5]/[0.08] bg-[#080807] text-[#EAE2D5] min-h-[340vh]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* Full-bleed 3D Macro Camera Stage */}
        <div className="relative h-full w-full">
          {/* Loading / WebGL Fallback */}
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${
              showPoster ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={posterUrl}
              alt="CLOFA ZANCAN skeleton chronograph"
              referrerPolicy="no-referrer"
              className="h-[70vh] w-auto object-contain"
            />
          </div>

          {!fallbackActive && (
            <div
              ref={mountRef}
              role="img"
              aria-label="Cinematic 3D camera journey into the CLOFA ZANCAN skeleton dial and mechanism"
              className={`h-full w-full transition-opacity duration-500 ${
                modelReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* Subtle optical vignette framing the macro mechanism hold */}
          <div
            ref={dofVignetteRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(8,8,7,0)_36%,rgba(8,8,7,0.86)_88%,#080807_100%)]"
          />

          {/* Ambient dark radial edge blend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_92%_90%_at_50%_50%,rgba(8,8,7,0)_62%,rgba(8,8,7,0.92)_100%)]"
          />

          {/* Left-edge gradient scrim keeping titles and beat captions legible over zoomed dial geometry */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-full md:w-[48%] bg-gradient-to-r from-[#080807]/90 via-[#080807]/55 to-transparent"
          />

          {/* Editorial Overlay: Top-Left Section Title + Crossfading Chapter Beat */}
          <div className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1440px] flex-col justify-between px-6 py-20 sm:px-10 lg:px-14">
            <div className="pt-4">
              <p className="font-brand text-[11px] font-normal uppercase tracking-[0.24em] text-[#C7A77B]">
                Journey Inside Time
              </p>
              <h3
                id="journey-heading"
                className="font-editorial mt-2 text-2xl sm:text-3xl font-normal tracking-[0.02em] text-[#EAE2D5]"
              >
                Caliber in Depth
              </h3>
            </div>

            {/* Bottom-Left Crossfading Beat Caption + Subtle Progress Rule */}
            <div className="relative flex flex-col gap-5 pb-2 md:max-w-sm">
              <div className="relative min-h-[132px]">
                {JOURNEY_CAPTIONS.map((beat) => {
                  const op = computeCaptionOpacity(progress, beat.range[0], beat.range[1]);
                  return (
                    <div
                      key={beat.id}
                      style={{
                        opacity: op,
                        transform: `translate3d(0, ${(1 - op) * 8}px, 0)`,
                      }}
                      className="absolute bottom-0 left-0 right-0"
                    >
                      <p className="font-brand text-[11px] font-normal uppercase tracking-[0.22em] text-[#C7A77B]">
                        {beat.eyebrow}
                      </p>
                      <h4 className="font-editorial mt-1.5 text-3xl lg:text-[2.25rem] font-normal leading-[1.08] text-[#EAE2D5]">
                        {beat.headline}{' '}
                        <em className="italic text-[#C7A77B]">{beat.accent}</em>
                      </h4>
                      <p className="font-ui mt-2 text-[15px] leading-relaxed text-[#EAE2D5]/80">
                        {beat.body}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Minimal 4-segment hairline phase track */}
              <div className="flex items-center gap-2" aria-hidden="true">
                {JOURNEY_CAPTIONS.map((beat, idx) => (
                  <span
                    key={beat.id}
                    className={`h-px transition-all duration-300 ${
                      idx === currentIdx
                        ? 'w-10 bg-[#C7A77B]'
                        : idx < currentIdx
                          ? 'w-5 bg-[#C7A77B]/45'
                          : 'w-5 bg-[#EAE2D5]/25'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
