import React, { useEffect, useRef, useState } from 'react';

export interface WatchAssemblySectionProps {
  onProgressChange?: (progress: number) => void;
}

const TOTAL_FRAMES = 123;
const ASSEMBLED_FRAME = TOTAL_FRAMES - 1; // frame_123.jpg
const MID_OPEN_FRAME = 87; // frame_088.jpg
const EXPLODED_FRAME = 11; // frame_012.jpg
const MECHANISM_FRAME = 46; // frame_047.jpg (exposed movement angle)

const FRAME_SRC = (index: number) =>
  `/assets/assembly-frames/frame_${String(index + 1).padStart(3, '0')}.jpg`;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const smoothstep01 = (t: number) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

function computeWindowOpacity(
  p: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number
): number {
  if (p <= inStart || p >= outEnd) return 0;
  if (p < inEnd) return smoothstep01((p - inStart) / Math.max(inEnd - inStart, 0.001));
  if (p > outStart) return 1 - smoothstep01((p - outStart) / Math.max(outEnd - outStart, 0.001));
  return 1;
}

function mapProgressToSequence(p: number): { frame: number; zoom: number } {
  const c = clamp01(p);

  // Phase 1 (0.00 -> 0.25): Complete Watch settles gently into opening rotation
  if (c < 0.25) {
    const t = smoothstep01(c / 0.25);
    return {
      frame: ASSEMBLED_FRAME - t * (ASSEMBLED_FRAME - MID_OPEN_FRAME),
      zoom: 0.98 + t * 0.02,
    };
  }

  // Phase 2 (0.25 -> 0.52): Controlled transition into Exploded View
  if (c < 0.52) {
    const t = smoothstep01((c - 0.25) / 0.27);
    return {
      frame: MID_OPEN_FRAME - t * (MID_OPEN_FRAME - EXPLODED_FRAME),
      zoom: 1 + t * 0.03,
    };
  }

  // Phase 3 (0.52 -> 0.78): Mechanism Close-Up framing the skeleton gear train
  if (c < 0.78) {
    const t = smoothstep01((c - 0.52) / 0.26);
    return {
      frame: EXPLODED_FRAME + t * (MECHANISM_FRAME - EXPLODED_FRAME),
      zoom: 1.03 + Math.sin(t * Math.PI * 0.5) * 0.19,
    };
  }

  // Phase 4 (0.78 -> 1.00): Smooth Reassembly back into the complete watch
  const t = smoothstep01((c - 0.78) / 0.22);
  return {
    frame: MECHANISM_FRAME + t * (ASSEMBLED_FRAME - MECHANISM_FRAME),
    zoom: 1.22 - t * 0.22,
  };
}

interface SequenceChapter {
  index: string;
  title: string;
  detail: string;
  range: readonly [number, number];
}

const SEQUENCE_CHAPTERS: SequenceChapter[] = [
  {
    index: '01',
    title: 'Complete Watch',
    detail: 'Rose-gold case profile, fluted crown, and black textured woven strap.',
    range: [0, 0.25],
  },
  {
    index: '02',
    title: 'Exploded View',
    detail: 'Crystal, bezel, chapter track, bridges, and gears suspended in sequence.',
    range: [0.25, 0.52],
  },
  {
    index: '03',
    title: 'Mechanism Close-Up',
    detail: 'Openworked skeleton plates, interlocking gear train, and balance assembly.',
    range: [0.52, 0.78],
  },
  {
    index: '04',
    title: 'Reassembly',
    detail: 'Every lifted layer returns flush inside the rose-gold silhouette.',
    range: [0.78, 1.01],
  },
];

export const WatchAssemblySection: React.FC<WatchAssemblySectionProps> = ({
  onProgressChange,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(TOTAL_FRAMES).fill(null)
  );
  const targetProgressRef = useRef(0);
  const currentFrameFloatRef = useRef(ASSEMBLED_FRAME);
  const lastDrawnIndexRef = useRef(-1);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const drawFrame = (requestedIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clampedIdx = Math.min(TOTAL_FRAMES - 1, Math.max(0, requestedIndex));
    let img = imagesRef.current[clampedIdx];

    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        const prev = clampedIdx - offset;
        const next = clampedIdx + offset;
        if (
          prev >= 0 &&
          imagesRef.current[prev]?.complete &&
          imagesRef.current[prev]!.naturalWidth > 0
        ) {
          img = imagesRef.current[prev];
          break;
        }
        if (
          next < TOTAL_FRAMES &&
          imagesRef.current[next]?.complete &&
          imagesRef.current[next]!.naturalWidth > 0
        ) {
          img = imagesRef.current[next];
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    if (canvas.width !== 1280 || canvas.height !== 720) {
      canvas.width = 1280;
      canvas.height = 720;
    }

    ctx.fillStyle = '#0A0A0A';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    let cancelled = false;
    let loadedCount = 0;
    let errorCount = 0;

    const loadFrame = (idx: number) =>
      new Promise<void>((resolve) => {
        if (imagesRef.current[idx]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.src = FRAME_SRC(idx);
        img.onload = () => {
          if (!cancelled) {
            loadedCount += 1;
            imagesRef.current[idx] = img;
            if (
              idx === ASSEMBLED_FRAME ||
              idx === EXPLODED_FRAME ||
              idx === MECHANISM_FRAME ||
              lastDrawnIndexRef.current === -1
            ) {
              const targetIdx = reducedMotion
                ? EXPLODED_FRAME
                : Math.round(currentFrameFloatRef.current);
              drawFrame(targetIdx);
              lastDrawnIndexRef.current = targetIdx;
              setFirstFrameReady(true);
              setLoadFailed(false);
            }
          }
          resolve();
        };
        img.onerror = () => {
          if (!cancelled) {
            errorCount += 1;
            if (loadedCount === 0 && errorCount >= 3) {
              setLoadFailed(true);
            }
          }
          resolve();
        };
      });

    const preloadAll = async () => {
      const priorityIndices: number[] = [
        ASSEMBLED_FRAME,
        MID_OPEN_FRAME,
        MECHANISM_FRAME,
        EXPLODED_FRAME,
      ];
      for (let i = ASSEMBLED_FRAME - 6; i >= EXPLODED_FRAME; i -= 6) {
        if (!priorityIndices.includes(i)) priorityIndices.push(i);
      }
      await Promise.all(priorityIndices.map(loadFrame));

      if (!cancelled && loadedCount === 0) {
        setLoadFailed(true);
        return;
      }

      const remaining: number[] = [];
      for (let i = ASSEMBLED_FRAME; i >= 0; i--) {
        if (!imagesRef.current[i]) remaining.push(i);
      }
      const batchSize = 12;
      for (let i = 0; i < remaining.length; i += batchSize) {
        if (cancelled) break;
        await Promise.all(remaining.slice(i, i + batchSize).map(loadFrame));
      }
    };

    preloadAll();

    return () => {
      cancelled = true;
    };
  }, [reducedMotion]);

  useEffect(() => {
    let rafId = 0;
    let running = true;

    const computeScrollTarget = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollableDistance = Math.max(section.offsetHeight - window.innerHeight, 1);
      const raw = -rect.top / scrollableDistance;
      const clamped = clamp01(raw);

      targetProgressRef.current = clamped;
      setScrollProgress(clamped);

      if (stageRef.current) {
        stageRef.current.style.setProperty('--scroll-progress', clamped.toFixed(4));
      }
      onProgressChange?.(clamped);
    };

    const tick = () => {
      if (!running) return;
      const targetFrame = reducedMotion
        ? EXPLODED_FRAME
        : mapProgressToSequence(targetProgressRef.current).frame;

      const diff = targetFrame - currentFrameFloatRef.current;
      if (Math.abs(diff) > 0.05) {
        currentFrameFloatRef.current += diff * 0.24;
      } else {
        currentFrameFloatRef.current = targetFrame;
      }

      const frameIdx = Math.round(currentFrameFloatRef.current);
      if (frameIdx !== lastDrawnIndexRef.current) {
        drawFrame(frameIdx);
        lastDrawnIndexRef.current = frameIdx;
      }

      rafId = requestAnimationFrame(tick);
    };

    computeScrollTarget();
    rafId = requestAnimationFrame(tick);

    window.addEventListener('scroll', computeScrollTarget, { passive: true });
    window.addEventListener('resize', computeScrollTarget, { passive: true });

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', computeScrollTarget);
      window.removeEventListener('resize', computeScrollTarget);
    };
  }, [onProgressChange, reducedMotion]);

  const effectiveProgress = reducedMotion ? 0.42 : scrollProgress;
  const stageScale = reducedMotion ? 1 : mapProgressToSequence(effectiveProgress).zoom;

  const activeLayerIndex = SEQUENCE_CHAPTERS.findIndex(
    (layer) => effectiveProgress >= layer.range[0] && effectiveProgress < layer.range[1]
  );
  const currentLayerIdx =
    activeLayerIndex === -1 ? SEQUENCE_CHAPTERS.length - 1 : activeLayerIndex;
  const activeLayer = SEQUENCE_CHAPTERS[currentLayerIdx];

  // Contextual detail callout opacities (Case, Dial, Strap) across key scroll windows
  const caseOpacity = reducedMotion
    ? 0.9
    : Math.max(
        computeWindowOpacity(effectiveProgress, 0.04, 0.1, 0.22, 0.28),
        computeWindowOpacity(effectiveProgress, 0.82, 0.88, 0.96, 1.0)
      );
  const dialOpacity = reducedMotion
    ? 1
    : computeWindowOpacity(effectiveProgress, 0.29, 0.36, 0.68, 0.76);
  const strapOpacity = reducedMotion
    ? 0.9
    : Math.max(
        computeWindowOpacity(effectiveProgress, 0.06, 0.12, 0.21, 0.27),
        computeWindowOpacity(effectiveProgress, 0.8, 0.86, 0.95, 1.0)
      );

  return (
    <section
      id="watch-assembly"
      ref={sectionRef}
      aria-label="Continuous watch assembly and mechanism sequence"
      data-scroll-section="watch-assembly"
      className="relative w-full border-t border-white/[0.08] bg-[#0A0A0A] text-[#F4F1EA] min-h-[215vh] md:min-h-[270vh]"
    >
      <div className="sticky top-0 flex min-h-[100dvh] w-full items-center overflow-x-hidden px-5 py-6 sm:px-10 sm:py-10 lg:px-14">
        <div
          ref={stageRef}
          id="watch-assembly-stage"
          data-assembly-stage="active"
          className="mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-8"
        >
          {/* Left Column: Chapter Framing */}
          <div className="lg:col-span-3 z-20">
            <p className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-[#E4B889]">
              Continuous Anatomy
            </p>
            <h2 className="font-editorial mt-2 sm:mt-3 text-[1.9rem] sm:text-4xl lg:text-[2.65rem] font-normal leading-[1.08] text-[#F4F1EA]">
              Separated to reveal{' '}
              <em className="italic text-[#E4B889]">the caliber.</em>
            </h2>
            <p className="font-ui mt-2.5 sm:mt-4 text-sm sm:text-[15px] leading-relaxed text-neutral-200 max-w-[36ch]">
              Follow the timepiece from full silhouette through exploded suspension, mechanism close-up, and clean reassembly.
            </p>
          </div>

          {/* Center Column: Continuous Scroll Canvas + Subtle Detail Callouts */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] overflow-hidden flex items-center justify-center">
              <div
                className="h-full w-full flex items-center justify-center"
                style={{
                  transform: `scale(${stageScale})`,
                  transformOrigin: '50% 48%',
                  willChange: 'transform',
                }}
              >
                {loadFailed ? (
                  <div className="flex flex-col items-center justify-center p-6">
                    <img
                      src="/assets/extracted/hero-watch.png"
                      alt="Rose gold skeleton chronograph wristwatch"
                      referrerPolicy="no-referrer"
                      className="h-64 sm:h-80 w-auto object-contain"
                    />
                  </div>
                ) : (
                  <>
                    {!firstFrameReady && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0A0A0A]">
                        <img
                          src="/assets/extracted/hero-watch.png"
                          alt=""
                          aria-hidden="true"
                          referrerPolicy="no-referrer"
                          className="h-48 sm:h-64 w-auto object-contain opacity-30"
                        />
                      </div>
                    )}
                    <canvas
                      ref={canvasRef}
                      width={1280}
                      height={720}
                      aria-label="Scroll-driven watch assembly, exploded view, mechanism close-up, and reassembly sequence"
                      className="block h-full w-full object-contain"
                    />
                  </>
                )}
              </div>

              {/* Seamless radial fade into obsidian background */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_92%_88%_at_50%_50%,rgba(10,10,10,0)_62%,rgba(10,10,10,0.9)_92%,#0A0A0A_100%)]"
              />

              {/* Restrained Detail Label: Dial */}
              <div
                aria-hidden={dialOpacity < 0.05}
                style={{ opacity: dialOpacity }}
                className="pointer-events-none absolute left-1.5 top-1.5 sm:left-4 sm:top-4 z-20 flex items-center gap-1.5 sm:gap-2.5 transition-opacity duration-200"
              >
                <div className="rounded-[3px] border border-white/10 bg-[#0A0A0A]/85 px-2 py-1 sm:px-2.5 sm:py-1.5 text-left">
                  <span className="font-ui block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#E4B889]">
                    Dial
                  </span>
                  <span className="font-ui hidden sm:block text-xs text-neutral-200">
                    Openworked track &amp; bridges
                  </span>
                </div>
                <span aria-hidden="true" className="h-px w-3 sm:w-8 bg-[#E4B889]/70" />
              </div>

              {/* Restrained Detail Label: Case */}
              <div
                aria-hidden={caseOpacity < 0.05}
                style={{ opacity: caseOpacity }}
                className="pointer-events-none absolute right-1.5 top-1.5 sm:right-4 sm:top-4 z-20 flex items-center gap-1.5 sm:gap-2.5 transition-opacity duration-200"
              >
                <span aria-hidden="true" className="h-px w-3 sm:w-8 bg-[#E4B889]/70" />
                <div className="rounded-[3px] border border-white/10 bg-[#0A0A0A]/85 px-2 py-1 sm:px-2.5 sm:py-1.5 text-right">
                  <span className="font-ui block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#E4B889]">
                    Case
                  </span>
                  <span className="font-ui hidden sm:block text-xs text-neutral-200">
                    Stepped rose-gold bezel
                  </span>
                </div>
              </div>

              {/* Restrained Detail Label: Strap */}
              <div
                aria-hidden={strapOpacity < 0.05}
                style={{ opacity: strapOpacity }}
                className="pointer-events-none absolute right-1.5 bottom-1.5 sm:right-4 sm:bottom-4 z-20 flex items-center gap-1.5 sm:gap-2.5 transition-opacity duration-200"
              >
                <span aria-hidden="true" className="h-px w-3 sm:w-8 bg-[#E4B889]/70" />
                <div className="rounded-[3px] border border-white/10 bg-[#0A0A0A]/85 px-2 py-1 sm:px-2.5 sm:py-1.5 text-right">
                  <span className="font-ui block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#E4B889]">
                    Strap
                  </span>
                  <span className="font-ui hidden sm:block text-xs text-neutral-200">
                    Black textured woven
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Restrained 4-Stage Sequence List */}
          <div className="lg:col-span-3 z-20">
            <ol className="hidden lg:flex flex-col gap-5 border-l border-white/15 pl-6">
              {SEQUENCE_CHAPTERS.map((layer, idx) => {
                const isActive = idx === currentLayerIdx;
                const isRevealed = idx <= currentLayerIdx;
                return (
                  <li
                    key={layer.index}
                    className={`transition-opacity duration-300 ${
                      isActive
                        ? 'opacity-100'
                        : isRevealed
                          ? 'opacity-75'
                          : 'opacity-55'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`h-px transition-all duration-300 ${
                          isActive ? 'w-4 bg-[#E4B889]' : 'w-2 bg-white/35'
                        }`}
                      />
                      <span
                        className={`font-ui text-xs tabular-nums tracking-[0.08em] ${
                          isActive ? 'text-[#E4B889] font-semibold' : 'text-neutral-300'
                        }`}
                      >
                        {layer.index}
                      </span>
                      <span className="font-ui text-[15px] font-medium text-[#F4F1EA]">
                        {layer.title}
                      </span>
                    </div>
                    <p
                      className={`font-ui mt-1.5 pl-9 text-sm leading-relaxed ${
                        isActive ? 'text-neutral-200' : 'text-neutral-300'
                      }`}
                    >
                      {layer.detail}
                    </p>
                  </li>
                );
              })}
            </ol>

            {/* Mobile/Tablet concise single active stage callout */}
            <div className="lg:hidden border-t border-white/15 pt-4">
              <div className="flex items-baseline gap-3">
                <span className="font-ui text-xs font-semibold tabular-nums tracking-[0.12em] text-[#E4B889]">
                  {activeLayer.index}
                </span>
                <h3 className="font-ui text-base font-medium text-[#F4F1EA]">
                  {activeLayer.title}
                </h3>
              </div>
              <p className="font-ui mt-1.5 text-[15px] leading-relaxed text-neutral-200">
                {activeLayer.detail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

