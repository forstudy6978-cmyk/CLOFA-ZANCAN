import React, { useEffect, useRef, useState } from 'react';
import { BAND_OPTIONS, WatchModel } from '../data/watches';
import { BandVariant } from '../three/WatchModelBuilder';
import { useWatch3D, Watch3DViewport } from './Watch3DProvider';

interface HeroStorySectionProps {
  watch: WatchModel;
  bandVariant: BandVariant;
  onBandVariantChange: (variant: BandVariant) => void;
  onBuyNow: (watch: WatchModel) => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function computeBandOpacity(
  progress: number,
  start: number,
  end: number,
  isFirst = false,
  isLast = false
): number {
  const fadeSpan = 0.08;
  if (isFirst) {
    if (progress <= end - fadeSpan) return 1;
    if (progress >= end) return 0;
    return clamp01((end - progress) / fadeSpan);
  }
  if (isLast) {
    if (progress <= start) return 0;
    if (progress >= start + fadeSpan) return 1;
    return clamp01((progress - start) / fadeSpan);
  }
  if (progress <= start || progress >= end) return 0;
  if (progress < start + fadeSpan) return clamp01((progress - start) / fadeSpan);
  if (progress > end - fadeSpan) return clamp01((end - progress) / fadeSpan);
  return 1;
}

export const HeroStorySection: React.FC<HeroStorySectionProps> = ({
  watch,
  bandVariant,
  onBandVariantChange,
  onBuyNow,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const targetProgressRef = useRef(0);
  const smoothedProgressRef = useRef(0);

  const { setHeroScrollProgress, setReducedMotion: setSharedReducedMotion } =
    useWatch3D();

  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    setSharedReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      setSharedReducedMotion(e.matches);
    };
    mq.addEventListener('change', onChange);

    const raf = requestAnimationFrame(() => setEntered(true));
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener('change', onChange);
    };
  }, [setSharedReducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setHeroScrollProgress(0);
      return;
    }

    let rafId = 0;
    let running = true;

    const updateTarget = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(section.offsetHeight - window.innerHeight, 1);
      targetProgressRef.current = clamp01(-rect.top / scrollable);
    };

    const tick = () => {
      if (!running) return;
      const diff = targetProgressRef.current - smoothedProgressRef.current;
      if (Math.abs(diff) > 0.0005) {
        smoothedProgressRef.current += diff * 0.16;
        setProgress(smoothedProgressRef.current);
        setHeroScrollProgress(smoothedProgressRef.current);
      } else if (smoothedProgressRef.current !== targetProgressRef.current) {
        smoothedProgressRef.current = targetProgressRef.current;
        setProgress(smoothedProgressRef.current);
        setHeroScrollProgress(smoothedProgressRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    updateTarget();
    rafId = requestAnimationFrame(tick);
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('resize', updateTarget, { passive: true });

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('resize', updateTarget);
    };
  }, [reducedMotion, setHeroScrollProgress]);

  const p = progress;
  const beat1Opacity = computeBandOpacity(p, 0, 0.35, true, false);
  const beat2Opacity = computeBandOpacity(p, 0.33, 0.68, false, false);
  const beat3Opacity = computeBandOpacity(p, 0.66, 1.05, false, true);

  const watchAlt =
    bandVariant === 'steel'
      ? 'Interactive 3D concept model of the rose-gold skeleton chronograph with brushed steel link bracelet'
      : 'Interactive 3D concept model of the rose-gold skeleton chronograph with black textured woven strap';

  const bandSelector = (
    <div
      className="flex flex-wrap items-center gap-3 pt-1"
      role="group"
      aria-label="3D timepiece band variant"
    >
      <span className="font-ui text-xs font-medium uppercase tracking-[0.14em] text-neutral-300">
        3D Band
      </span>
      <div className="flex items-center border-b border-white/20">
        {BAND_OPTIONS.map((opt) => {
          const active = bandVariant === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onBandVariantChange(opt.id)}
              className={`font-ui relative px-3 py-2 text-xs font-medium uppercase tracking-[0.1em] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373] ${
                active
                  ? 'text-[#E4B889]'
                  : 'text-neutral-300 hover:text-[#F4F1EA]'
              }`}
            >
              {opt.shortLabel}
              <span
                aria-hidden="true"
                className={`absolute bottom-0 left-0 right-0 h-px transition-opacity duration-200 ${
                  active ? 'bg-[#E4B889] opacity-100' : 'opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );

  const scrollToAnatomy = () => {
    const el = document.getElementById('watch-assembly');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  if (reducedMotion) {
    return (
      <section
        aria-labelledby="hero-heading"
        className="w-full bg-[#0A0A0A] text-[#F4F1EA]"
      >
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-6 py-16 sm:px-10 md:grid-cols-12 md:py-24 lg:px-14">
          <div className="md:col-span-6 space-y-5">
            <p className="font-ui text-xs font-semibold uppercase tracking-[0.18em] text-[#E4B889]">
              Portfolio Horology Concept
            </p>
            <h1
              id="hero-heading"
              className="font-editorial text-4xl sm:text-5xl lg:text-[4rem] font-normal uppercase tracking-[0.02em] leading-[1.04] text-[#F4F1EA]"
            >
              WATCH FUTURE
              <span className="mt-1.5 block text-[0.55em] normal-case italic tracking-normal text-[#E4B889]">
                Openworked in rose gold.
              </span>
            </h1>
            <p className="font-ui max-w-[44ch] text-base leading-[1.7] text-neutral-200">
              {watch.description}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1">
              <button
                type="button"
                onClick={() => onBuyNow(watch)}
                className="font-ui inline-flex items-center justify-center rounded-[4px] bg-[#F4F1EA] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors duration-200 hover:bg-[#D4A373] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A373]"
              >
                Request Details
              </button>
              <button
                type="button"
                onClick={scrollToAnatomy}
                className="font-ui border-b border-white/25 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-200 transition-colors duration-200 hover:border-[#D4A373] hover:text-[#E4B889] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
              >
                Explore Anatomy
              </button>
            </div>
            {bandSelector}
          </div>
          <div className="md:col-span-6 h-[380px] sm:h-[440px]">
            <Watch3DViewport
              slot="hero"
              posterUrl={watch.image}
              alt={watchAlt}
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative w-full bg-[#0A0A0A] text-[#F4F1EA] min-h-[165vh] md:min-h-[210vh]"
    >
      <div className="sticky top-0 flex min-h-[100dvh] md:min-h-[calc(100vh-5rem)] w-full items-center overflow-x-hidden px-5 py-5 sm:px-10 sm:py-8 lg:px-14">
        {/* Soft restrained spotlight behind the 3D watch */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(212,163,115,0.06),rgba(10,10,10,0)_52%)]"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-[1280px] grid-cols-1 items-center gap-4 sm:gap-6 md:grid-cols-12 md:gap-10">
          {/* Left Editorial Column (Crossfading 3 Scroll Beats) */}
          <div
            className={`order-2 md:order-1 md:col-span-6 relative min-h-[285px] sm:min-h-[300px] md:min-h-[360px] flex items-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {/* Beat 1: Opening Hero */}
            <div
              style={{
                opacity: beat1Opacity,
                pointerEvents: beat1Opacity > 0.25 ? 'auto' : 'none',
                transform: `translate3d(0, ${(1 - beat1Opacity) * -10}px, 0)`,
              }}
              className="w-full"
            >
              <p className="font-ui text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#E4B889]">
                Portfolio Horology Concept
              </p>
              <h1
                id="hero-heading"
                className="font-editorial mt-2 sm:mt-3 text-[2.25rem] sm:text-5xl lg:text-[4.15rem] font-normal uppercase tracking-[0.02em] leading-[1.03] text-[#F4F1EA]"
              >
                WATCH FUTURE
                <span className="mt-1 sm:mt-1.5 block text-[0.54em] normal-case italic tracking-normal text-[#E4B889]">
                  Openworked in rose gold.
                </span>
              </h1>
              <p className="font-ui mt-3 sm:mt-4 max-w-[44ch] text-[15px] sm:text-base leading-[1.6] sm:leading-[1.7] text-neutral-200">
                {watch.description}
              </p>
              <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-4 sm:gap-5">
                <button
                  type="button"
                  onClick={() => onBuyNow(watch)}
                  className="font-ui inline-flex items-center justify-center rounded-[4px] bg-[#F4F1EA] px-6 py-3 sm:px-8 sm:py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors duration-200 hover:bg-[#D4A373] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A373]"
                >
                  Request Details
                </button>
                <button
                  type="button"
                  onClick={scrollToAnatomy}
                  className="font-ui border-b border-white/25 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-200 transition-colors duration-200 hover:border-[#D4A373] hover:text-[#E4B889] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
                >
                  Explore Anatomy
                </button>
              </div>
              <div className="mt-4 sm:mt-5">{bandSelector}</div>
            </div>

            {/* Beat 2: Form & Rose-Gold Metalwork */}
            <div
              aria-hidden={beat2Opacity < 0.2}
              style={{
                opacity: beat2Opacity,
                pointerEvents: beat2Opacity > 0.25 ? 'auto' : 'none',
                transform: `translate3d(0, ${(0.5 - p) * 20}px, 0)`,
              }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <p className="font-ui text-xs font-semibold uppercase tracking-[0.18em] text-[#E4B889]">
                Form &amp; Metalwork
              </p>
              <h2 className="font-editorial mt-3 text-3xl sm:text-4xl lg:text-[3.25rem] font-normal leading-[1.08] text-[#F4F1EA] max-w-[16ch]">
                Openworked form meets{' '}
                <em className="italic text-[#E4B889]">classic horology.</em>
              </h2>
              <p className="font-ui mt-4 max-w-[44ch] text-base leading-[1.7] text-neutral-200">
                {bandVariant === 'steel'
                  ? 'Brushed and polished rose-gold tone surfaces frame integrated lugs, dual pushers, a fluted crown, and the alternate brushed steel link bracelet.'
                  : 'Brushed and polished rose-gold tone surfaces frame integrated lugs, dual pushers, a fluted crown, and the default black textured woven strap.'}
              </p>
            </div>

            {/* Beat 3: Exposed Dial Architecture */}
            <div
              aria-hidden={beat3Opacity < 0.2}
              style={{
                opacity: beat3Opacity,
                pointerEvents: beat3Opacity > 0.25 ? 'auto' : 'none',
                transform: `translate3d(0, ${(1 - beat3Opacity) * 12}px, 0)`,
              }}
              className="absolute inset-0 flex flex-col justify-center"
            >
              <p className="font-ui text-xs font-semibold uppercase tracking-[0.18em] text-[#E4B889]">
                Exposed Architecture
              </p>
              <h2 className="font-editorial mt-3 text-3xl sm:text-4xl lg:text-[3.25rem] font-normal leading-[1.08] text-[#F4F1EA] max-w-[16ch]">
                Every bridge{' '}
                <em className="italic text-[#E4B889]">left in sight.</em>
              </h2>
              <p className="font-ui mt-4 max-w-[44ch] text-base leading-[1.7] text-neutral-200">
                Beneath the black minute track, dark skeletonized plates, twin subdial registers, and a 6-o’clock balance cage present the internal layout openly.
              </p>
            </div>
          </div>

          {/* Right Real-Time 3D Watch Stage */}
          <div
            className={`order-1 md:order-2 md:col-span-6 flex items-center justify-center transition-all duration-700 delay-100 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              entered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
            }`}
          >
            <div className="h-[34dvh] min-h-[225px] max-h-[300px] sm:h-[42vh] sm:max-h-none md:h-[64vh] w-full">
              <Watch3DViewport
                slot="hero"
                posterUrl={watch.image}
                alt={watchAlt}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

