import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import studyCaseImg from '../assets/images/case_presentation_macro_1795544035684.jpg';

gsap.registerPlugin(ScrollTrigger);

interface BrandStorySectionProps {
  onOpenStoryModal: () => void;
}

const ATELIER_METRICS = [
  { value: '312', label: 'Hand-Finished Components' },
  { value: '72 HRS', label: 'Twin-Barrel Reserve' },
  { value: '28,800', label: 'Vibrations Per Hour' },
];

export const BrandStorySection: React.FC<BrandStorySectionProps> = ({
  onOpenStoryModal,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageWrapRef = useRef<HTMLDivElement | null>(null);
  const imageElRef = useRef<HTMLImageElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(copyRef.current, {
        y: 32,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: copyRef.current,
          start: 'top 82%',
          once: true,
        },
      });

      if (imageElRef.current && imageWrapRef.current) {
        gsap.fromTo(
          imageElRef.current,
          { scale: 1.1, yPercent: -5 },
          {
            scale: 1.0,
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: imageWrapRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="our-story"
      ref={sectionRef}
      aria-labelledby="story-heading"
      className="relative w-full border-t border-[#EAE2D5]/[0.08] bg-[#080807] text-[#EAE2D5]"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-24 sm:px-10 sm:py-32 lg:px-14 lg:py-36">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Minimalist Large Luxury Imagery with Scroll Parallax */}
          <div className="lg:col-span-6">
            <div
              ref={imageWrapRef}
              className="relative h-full min-h-[340px] sm:min-h-[440px] lg:min-h-[520px] w-full overflow-hidden border border-[#EAE2D5]/12 bg-[#151310]"
            >
              <img
                ref={imageElRef}
                src={studyCaseImg}
                alt="Sculpted rose-gold openworked chronograph resting on matte obsidian cushion"
                loading="lazy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080807]/75 via-transparent to-[#080807]/25"
              />
              <div className="pointer-events-none absolute bottom-5 left-6 right-6 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#EAE2D5]/75">
                <span className="font-brand text-[#C7A77B]">Atelier Monograph</span>
                <span className="font-ui">Geneva · Milan</span>
              </div>
            </div>
          </div>

          {/* Right Editorial Narrative */}
          <div
            ref={copyRef}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <div className="flex items-center gap-4">
              <span className="font-brand text-[11px] uppercase tracking-[0.26em] text-[#C7A77B]">
                Our Story
              </span>
              <span aria-hidden="true" className="h-px w-16 bg-[#9A7250]/60" />
            </div>

            <h2
              id="story-heading"
              className="font-editorial mt-5 text-[clamp(2.35rem,4.4vw,4rem)] font-normal uppercase tracking-[0.03em] leading-[1.02] text-[#EAE2D5]"
            >
              BEYOND THE MEASURE OF TIME.
            </h2>

            <p className="font-ui mt-7 max-w-[52ch] text-base leading-[1.8] text-[#EAE2D5]/85">
              Founded as an architectural exercise in modern haute horlogerie, CLOFA ZANCAN strips away the conventional dial to leave only structure, tension, and light. Every bridge is carved to frame the oscillating heart rather than conceal it.
            </p>

            <p className="font-ui mt-4 max-w-[52ch] text-[15px] leading-[1.8] text-[#88827B]">
              By pairing brushed dark titanium and warm rose-bronze alloys with hand-chamfered flanks and woven alligator textures, each timepiece balances centuries-old Swiss mechanical discipline with nocturnal contemporary restraint.
            </p>

            {/* Clean Unboxed Tabular Metrics */}
            <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-[#EAE2D5]/12 pt-8">
              {ATELIER_METRICS.map((metric) => (
                <div key={metric.label}>
                  <dt className="font-editorial text-2xl sm:text-3xl font-normal tabular-nums tracking-wide text-[#C7A77B]">
                    {metric.value}
                  </dt>
                  <dd className="font-ui mt-1.5 text-[11px] uppercase tracking-[0.16em] text-[#88827B]">
                    {metric.label}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10">
              <button
                type="button"
                onClick={onOpenStoryModal}
                className="font-ui inline-flex items-center justify-center border border-[#EAE2D5]/35 px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#EAE2D5] transition-colors duration-200 hover:border-[#C7A77B] hover:bg-[#C7A77B] hover:text-[#080807] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7A77B]"
              >
                Read the Atelier Dossier
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
