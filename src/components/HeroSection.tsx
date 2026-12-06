import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { HERO_WATCH_IMAGE, WatchModel } from '../data/watches';
import { HeroAtmosphereCanvas } from './HeroAtmosphereCanvas';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  featuredWatch: WatchModel;
  onDiscoverWatch: () => void;
  onInspectWatch: (watch: WatchModel) => void;
  onOpenConfigurator: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featuredWatch,
  onDiscoverWatch,
  onInspectWatch,
  onOpenConfigurator,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const darkVeilRef = useRef<HTMLDivElement | null>(null);
  const ambientGlowRef = useRef<HTMLDivElement | null>(null);
  const volumetricRayRef = useRef<HTMLDivElement | null>(null);
  const haloWrapRef = useRef<HTMLDivElement | null>(null);
  const particlesWrapRef = useRef<HTMLDivElement | null>(null);

  const watchScrollGroupRef = useRef<HTMLDivElement | null>(null);
  const watchTiltRef = useRef<HTMLDivElement | null>(null);
  const watchRevealRef = useRef<HTMLDivElement | null>(null);
  const bezelSweepRef = useRef<HTMLDivElement | null>(null);
  const interactiveGlintRef = useRef<HTMLDivElement | null>(null);

  const leftCopyRef = useRef<HTMLDivElement | null>(null);
  const brandRowRef = useRef<HTMLDivElement | null>(null);
  const headlineLine1Ref = useRef<HTMLSpanElement | null>(null);
  const headlineLine2Ref = useRef<HTMLSpanElement | null>(null);
  const subtextRef = useRef<HTMLParagraphElement | null>(null);
  const ctaWrapRef = useRef<HTMLDivElement | null>(null);
  const scrollCueRef = useRef<HTMLDivElement | null>(null);
  const rocksWrapRef = useRef<HTMLDivElement | null>(null);
  const exitMaskRef = useRef<HTMLDivElement | null>(null);

  const mouseXRef = useRef(0);
  const mouseYRef = useRef(0);

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // GSAP Entrance Choreography + ScrollTrigger Product-Film Transition
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reducedMotion) {
      gsap.set(darkVeilRef.current, { opacity: 0, display: 'none' });
      gsap.set(
        [
          ambientGlowRef.current,
          volumetricRayRef.current,
          haloWrapRef.current,
          particlesWrapRef.current,
          watchRevealRef.current,
          brandRowRef.current,
          subtextRef.current,
          ctaWrapRef.current,
          scrollCueRef.current,
        ],
        { opacity: 1, clearProps: 'transform,clipPath' }
      );
      gsap.set([headlineLine1Ref.current, headlineLine2Ref.current], {
        opacity: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        y: 0,
      });
      return;
    }

    let safetyTimer = 0;

    const ctx = gsap.context(() => {
      // Subtle entrance lift without ever hiding copy or watch at opacity 0 on frame 1
      gsap.set(darkVeilRef.current, { opacity: 0, display: 'none' });
      gsap.set(
        [
          ambientGlowRef.current,
          volumetricRayRef.current,
          haloWrapRef.current,
          particlesWrapRef.current,
          watchRevealRef.current,
          brandRowRef.current,
          headlineLine1Ref.current,
          headlineLine2Ref.current,
          subtextRef.current,
          ctaWrapRef.current,
          scrollCueRef.current,
        ],
        { opacity: 1, clearProps: 'clipPath' }
      );

      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .fromTo(
          watchRevealRef.current,
          { scale: 0.96, y: 12 },
          { scale: 1, y: 0, duration: 0.95 },
          0
        )
        .fromTo(
          [headlineLine1Ref.current, headlineLine2Ref.current],
          { y: 14 },
          { y: 0, duration: 0.75, stagger: 0.08 },
          0
        )
        .fromTo(
          bezelSweepRef.current,
          { xPercent: -135, opacity: 0 },
          {
            xPercent: 145,
            opacity: 0.85,
            duration: 1.2,
            ease: 'power2.inOut',
          },
          0.35
        )
        .to(bezelSweepRef.current, { opacity: 0, duration: 0.3 }, 1.35);

      safetyTimer = window.setTimeout(() => {
        if (watchRevealRef.current) {
          gsap.set(watchRevealRef.current, { opacity: 1 });
        }
      }, 1500);

      // ScrollTrigger cinematic camera push & dark mask transition
      const isDesktop = window.matchMedia('(min-width: 768px)').matches;
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: isDesktop ? '+=75%' : '+=45%',
          pin: isDesktop,
          scrub: 1.05,
          anticipatePin: 1,
        },
      });

      scrollTl
        .to(
          leftCopyRef.current,
          {
            y: -85,
            opacity: 0,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          scrollCueRef.current,
          {
            y: 24,
            opacity: 0,
            ease: 'power2.in',
          },
          0
        )
        .to(
          watchScrollGroupRef.current,
          {
            scale: isDesktop ? 1.24 : 1.12,
            xPercent: isDesktop ? -5 : 0,
            yPercent: -3,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          haloWrapRef.current,
          {
            scale: 1.32,
            opacity: 0.2,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          ambientGlowRef.current,
          {
            scale: 1.25,
            opacity: 0.3,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          rocksWrapRef.current,
          {
            yPercent: 22,
            opacity: 0.25,
            ease: 'power2.inOut',
          },
          0
        )
        .to(
          exitMaskRef.current,
          {
            opacity: 1,
            ease: 'power2.in',
          },
          0.38
        );
    }, section);

    return () => {
      window.clearTimeout(safetyTimer);
      ctx.revert();
    };
  }, [reducedMotion]);

  // Interactive Pointer Tilt & Depth Parallax
  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    const tiltEl = watchTiltRef.current;
    const haloEl = haloWrapRef.current;
    const glintEl = interactiveGlintRef.current;
    if (!section || !tiltEl) return;

    const rotXTo = gsap.quickTo(tiltEl, 'rotationX', { duration: 0.65, ease: 'power3.out' });
    const rotYTo = gsap.quickTo(tiltEl, 'rotationY', { duration: 0.65, ease: 'power3.out' });
    const transXTo = gsap.quickTo(tiltEl, 'x', { duration: 0.75, ease: 'power3.out' });
    const transYTo = gsap.quickTo(tiltEl, 'y', { duration: 0.75, ease: 'power3.out' });
    const haloXTo = haloEl
      ? gsap.quickTo(haloEl, 'x', { duration: 0.9, ease: 'power3.out' })
      : null;
    const haloYTo = haloEl
      ? gsap.quickTo(haloEl, 'y', { duration: 0.9, ease: 'power3.out' })
      : null;
    const glintXTo = glintEl
      ? gsap.quickTo(glintEl, 'xPercent', { duration: 0.6, ease: 'power2.out' })
      : null;

    gsap.set(tiltEl, { transformPerspective: 1300, transformStyle: 'preserve-3d' });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

      mouseXRef.current = nx;
      mouseYRef.current = ny;

      rotYTo(nx * 6.5);
      rotXTo(-ny * 5.0);
      transXTo(nx * 10);
      transYTo(ny * 8);
      haloXTo?.(-nx * 14);
      haloYTo?.(-ny * 10);
      glintXTo?.(nx * 32);
    };

    const onPointerLeave = () => {
      mouseXRef.current = 0;
      mouseYRef.current = 0;
      rotYTo(0);
      rotXTo(0);
      transXTo(0);
      transYTo(0);
      haloXTo?.(0);
      haloYTo?.(0);
      glintXTo?.(0);
    };

    section.addEventListener('pointermove', onPointerMove, { passive: true });
    section.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      section.removeEventListener('pointermove', onPointerMove);
      section.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reducedMotion]);

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#080807] text-[#EAE2D5]"
    >
      {/* Initial Deep Darkness Veil (fades on mount) */}
      <div
        ref={darkVeilRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 bg-[#080807]"
      />

      {/* Warm Bronze & Champagne Gold Atmospheric Illumination behind the Watch */}
      <div
        ref={ambientGlowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(circle at 67% 50%, rgba(199,167,123,0.22) 0%, rgba(154,114,80,0.16) 24%, rgba(21,19,16,0.45) 48%, rgba(8,8,7,0.96) 76%)',
        }}
      />

      {/* Subtle Diagonal Volumetric Bronze Light Shaft */}
      <div
        ref={volumetricRayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-85"
        style={{
          background:
            'conic-gradient(from 215deg at 74% 18%, rgba(199,167,123,0) 0deg, rgba(199,167,123,0.09) 24deg, rgba(154,114,80,0.04) 48deg, rgba(8,8,7,0) 78deg)',
          filter: 'blur(26px)',
        }}
      />

      {/* Multi-Depth Three.js Atmospheric Dust Particles */}
      <div ref={particlesWrapRef} className="pointer-events-none absolute inset-0 z-[2]">
        <HeroAtmosphereCanvas
          mouseXRef={mouseXRef}
          mouseYRef={mouseYRef}
          reducedMotion={reducedMotion}
        />
      </div>

      {/* Main Hero Grid Container */}
      <div className="relative z-10 mx-auto grid min-h-[100dvh] w-full max-w-[1440px] grid-cols-1 items-center gap-6 px-6 pt-24 pb-20 sm:px-10 md:grid-cols-12 md:gap-8 md:pt-20 md:pb-16 lg:px-14">
        {/* Left Editorial Column (Immediate contrast & balanced density) */}
        <div
          ref={leftCopyRef}
          className="order-2 md:order-1 md:col-span-6 relative z-20 flex flex-col items-start"
        >
          {/* Kicker + Thin Bronze Rule */}
          <div ref={brandRowRef} className="flex w-full max-w-[440px] items-center gap-5">
            <span className="font-brand text-xs font-normal uppercase tracking-[0.28em] text-[#C7A77B] whitespace-nowrap shrink-0">
              CLOFA ZANCAN · GENEVA
            </span>
            <span
              aria-hidden="true"
              className="h-px flex-1 bg-gradient-to-r from-[#C7A77B]/65 via-[#9A7250]/30 to-transparent"
            />
          </div>

          {/* Display Headline */}
          <h1
            id="hero-heading"
            className="font-editorial mt-4 sm:mt-6 text-[clamp(3.15rem,6.5vw,6.25rem)] font-normal uppercase tracking-[0.03em] leading-[0.94] text-[#EAE2D5]"
          >
            <span className="block overflow-hidden pb-1">
              <span ref={headlineLine1Ref} className="block will-change-transform">
                TIME,
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span ref={headlineLine2Ref} className="block will-change-transform">
                REDEFINED.
              </span>
            </span>
          </h1>

          {/* Supporting Text + Key Caliber Anchor */}
          <p
            ref={subtextRef}
            className="font-editorial mt-4 sm:mt-5 text-xl sm:text-[1.5rem] font-normal tracking-[0.08em] text-[#EAE2D5]"
          >
            Precision in every detail.
          </p>
          <p className="font-ui mt-2.5 max-w-[44ch] text-[15px] leading-relaxed text-[#D4CDC2]">
            {featuredWatch.name} — {featuredWatch.caliber}, 72-hour twin-barrel reserve, hand-finished titanium &amp; rose-bronze architecture.{' '}
            <span className="font-medium text-[#C7A77B]">{featuredWatch.price}</span>.
          </p>

          {/* CTA Row: Primary Collection + Desktop 3D Studio */}
          <div ref={ctaWrapRef} className="mt-7 sm:mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onDiscoverWatch}
              className="font-ui group relative inline-flex items-center gap-4 overflow-hidden border border-[#C7A77B] bg-[#C7A77B] px-7 py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#080807] transition-colors duration-300 hover:border-[#EAE2D5] hover:bg-[#EAE2D5] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C7A77B]"
            >
              <span className="relative z-10">Discover the Watch</span>
              <ArrowRight className="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onOpenConfigurator}
              className="font-ui hidden md:inline-flex items-center gap-3 border border-[#EAE2D5]/45 bg-[#080807]/65 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#EAE2D5] transition-colors duration-200 hover:border-[#C7A77B] hover:text-[#C7A77B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C7A77B]"
            >
              Open 3D Configurator
            </button>
          </div>
        </div>

        {/* Right Side: Dominant Isolated Skeleton Watch + Soft Circular Halo */}
        <div className="order-1 md:order-2 md:col-span-6 relative flex items-center justify-center md:justify-end">
          <div
            ref={watchScrollGroupRef}
            className="relative flex w-full max-w-[440px] sm:max-w-[540px] md:max-w-[660px] lg:max-w-[780px] items-center justify-center will-change-transform md:translate-x-4 lg:translate-x-8"
          >
            {/* Soft Circular Champagne-Gold Halo Ring behind the Watch */}
            <div
              ref={haloWrapRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="cz-halo-breathe relative h-[82%] w-[82%] max-h-[580px] max-w-[580px] aspect-square">
                <svg viewBox="0 0 400 400" className="h-full w-full overflow-visible">
                  <defs>
                    <linearGradient id="czHaloGrad" x1="15%" y1="85%" x2="85%" y2="15%">
                      <stop offset="0%" stopColor="#9A7250" stopOpacity="0.12" />
                      <stop offset="50%" stopColor="#C7A77B" stopOpacity="0.45" />
                      <stop offset="80%" stopColor="#EAE2D5" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#9A7250" stopOpacity="0.22" />
                    </linearGradient>
                    <filter id="czHaloBlur" x="-25%" y="-25%" width="150%" height="150%">
                      <feGaussianBlur stdDeviation="5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  {/* Soft Outer Glow Circle */}
                  <circle
                    cx="200"
                    cy="200"
                    r="168"
                    fill="none"
                    stroke="url(#czHaloGrad)"
                    strokeWidth="2.5"
                    opacity="0.35"
                    filter="url(#czHaloBlur)"
                  />
                  {/* Crisp Luminous Rim Circle */}
                  <circle
                    cx="200"
                    cy="200"
                    r="168"
                    fill="none"
                    stroke="url(#czHaloGrad)"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>
            </div>

            {/* Interactive 3D Tilt + Subtle Ambient Float + Watch Silhouette */}
            <div ref={watchTiltRef} className="relative z-10 w-full will-change-transform">
              <div className="cz-watch-float relative w-full">
                <div
                  ref={watchRevealRef}
                  className="group relative mx-auto w-full cursor-pointer select-none will-change-transform"
                  onClick={() => onInspectWatch(featuredWatch)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${featuredWatch.name} details`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onInspectWatch(featuredWatch);
                    }
                  }}
                >
                  {/* Soft Drop Shadow grounding the watch into darkness */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[12%] rounded-full bg-[#080807]/85 blur-3xl"
                  />

                  {/* Main Isolated Skeleton Watch PNG (Proportional & Realistic) */}
                  <img
                    src={HERO_WATCH_IMAGE}
                    alt="CLOFA ZANCAN Nocturne Squelette openworked mechanical skeleton wristwatch"
                    decoding="sync"
                    fetchPriority="high"
                    onLoad={() => ScrollTrigger.refresh()}
                    className="relative z-10 block h-auto w-full object-contain drop-shadow-[0_28px_50px_rgba(0,0,0,0.92)]"
                    style={{
                      filter: 'contrast(1.04) brightness(0.98)',
                    }}
                  />

                  {/* Clipped Specular Metallic Light Sweep Mask (constrained strictly to the watch cutout) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
                    style={{
                      WebkitMaskImage: `url(${HERO_WATCH_IMAGE})`,
                      maskImage: `url(${HERO_WATCH_IMAGE})`,
                      WebkitMaskSize: 'contain',
                      maskSize: 'contain',
                      WebkitMaskRepeat: 'no-repeat',
                      maskRepeat: 'no-repeat',
                      WebkitMaskPosition: 'center',
                      maskPosition: 'center',
                    }}
                  >
                    {/* Animated Entrance Bezel Light Sweep */}
                    <div
                      ref={bezelSweepRef}
                      className="absolute -inset-y-12 left-0 w-[34%] rotate-[24deg]"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(234,226,213,0) 0%, rgba(234,226,213,0.12) 35%, rgba(234,226,213,0.42) 50%, rgba(199,167,123,0.14) 65%, rgba(234,226,213,0) 100%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                    {/* Cursor-Responsive Subtle Metallic Reflection */}
                    <div
                      ref={interactiveGlintRef}
                      className="absolute inset-0 opacity-30 transition-opacity duration-500 group-hover:opacity-55"
                      style={{
                        background:
                          'radial-gradient(ellipse 34% 48% at 52% 36%, rgba(234,226,213,0.32) 0%, rgba(199,167,123,0.12) 45%, rgba(8,8,7,0) 75%)',
                        mixBlendMode: 'screen',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dark Rocky Mountain-Like Foreground Silhouette (watch emerges behind/from stone) */}
      <div
        ref={rocksWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[22vh] min-h-[140px] max-h-[240px] overflow-hidden"
      >
        <svg
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="rockBackGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1A1511" />
              <stop offset="45%" stopColor="#0E0C0A" />
              <stop offset="100%" stopColor="#080807" />
            </linearGradient>
            <linearGradient id="rockFrontGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14110E" />
              <stop offset="55%" stopColor="#0B0A09" />
              <stop offset="100%" stopColor="#080807" />
            </linearGradient>
            <linearGradient id="rockRimLeft" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9A7250" stopOpacity="0.06" />
              <stop offset="42%" stopColor="#C7A77B" stopOpacity="0.34" />
              <stop offset="72%" stopColor="#9A7250" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#080807" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="rockRimRight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C7A77B" stopOpacity="0.5" />
              <stop offset="40%" stopColor="#9A7250" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#080807" stopOpacity="0.06" />
            </linearGradient>
          </defs>

          {/* Back Ridge Layer */}
          <path
            d="M0,260 L0,188 L110,164 L220,178 L345,134 L465,152 L590,118 L705,148 L825,182 L945,156 L1085,112 L1235,96 L1365,78 L1440,86 L1440,260 Z"
            fill="url(#rockBackGrad)"
          />

          {/* Warm Bronze Rim Highlight on Left & Right Crests */}
          <path
            d="M20,186 L110,164 L220,178 L345,134 L465,152 L590,118 L660,136"
            fill="none"
            stroke="url(#rockRimLeft)"
            strokeWidth="2"
          />
          <path
            d="M1060,120 L1235,96 L1365,78 L1440,86"
            fill="none"
            stroke="url(#rockRimRight)"
            strokeWidth="2.2"
          />

          {/* Foreground Sculpted Rock Silhouette */}
          <path
            d="M0,260 L0,210 L85,182 L195,204 L310,174 L430,206 L545,188 L675,222 L815,218 L975,184 L1120,152 L1265,126 L1395,110 L1440,116 L1440,260 Z"
            fill="url(#rockFrontGrad)"
          />
        </svg>

        {/* Bottom Grounding Gradient */}
        <div
          className="absolute inset-x-0 bottom-0 h-16"
          style={{
            background: 'linear-gradient(to top, #080807 15%, rgba(8,8,7,0) 100%)',
          }}
        />
      </div>

      {/* Bottom Center Scroll Cue (matching Reference 1) */}
      <div
        ref={scrollCueRef}
        className="pointer-events-none absolute inset-x-0 bottom-4 sm:bottom-5 z-25 flex items-center justify-center px-6"
      >
        <div className="flex w-full max-w-[1440px] items-center gap-5">
          <span aria-hidden="true" className="h-px flex-1 bg-[#EAE2D5]/12" />
          <div className="flex flex-col items-center gap-2">
            <span aria-hidden="true" className="h-4 w-px bg-[#EAE2D5]/45" />
            <span className="font-ui text-[10px] font-medium uppercase tracking-[0.28em] text-[#EAE2D5]/80 whitespace-nowrap">
              Scroll to Explore
            </span>
          </div>
          <span aria-hidden="true" className="h-px flex-1 bg-[#EAE2D5]/12" />
        </div>
      </div>

      {/* Dark Scroll Transition Mask */}
      <div
        ref={exitMaskRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 opacity-0"
        style={{
          background:
            'radial-gradient(circle at 60% 50%, rgba(8,8,7,0.45) 0%, rgba(8,8,7,0.92) 62%, #080807 100%)',
        }}
      />
    </section>
  );
};
