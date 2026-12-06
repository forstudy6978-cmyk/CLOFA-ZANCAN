import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import studyMovementImg from '../assets/images/movement_assembly_macro_1795544035405.jpg';
import studyCaseImg from '../assets/images/case_presentation_macro_1795544035684.jpg';
import dialLatticeImg from '../assets/images/dial_lattice_closeup.png';
import { HERO_WATCH_IMAGE } from '../data/watches';
import { BandVariant } from '../three/WatchModelBuilder';
import { WatchAssemblySection } from './WatchAssemblySection';
import { JourneyInsideTimeSection } from './JourneyInsideTimeSection';

gsap.registerPlugin(ScrollTrigger);

interface CraftsmanshipSectionProps {
  posterUrl: string;
  bandVariant: BandVariant;
  paused?: boolean;
  onOpenCraftModal: () => void;
  onOpenConfigurator: () => void;
}

interface CraftChapter {
  index: string;
  tag: string;
  title: string;
  description: string;
  detail: string;
  image: string;
  alt: string;
  imgClassName: string;
}

const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    index: '01',
    tag: 'Skeleton Dial',
    title: 'Openworked Dial Lattice',
    description:
      'Cut away by spark erosion and finished by hand with straight-grained satin flanks, the dial lattice exposes the mainspring barrel and twin chronograph registers beneath suspended baton markers.',
    detail: '0.45mm Openworked Bridge Profile',
    image: dialLatticeImg,
    alt: 'Macro close-up of the openworked skeleton dial, central pinion, and fluted crown',
    imgClassName: 'object-contain scale-[1.06] p-4 sm:p-6',
  },
  {
    index: '02',
    tag: 'Internal Gears',
    title: 'Interlocking Wheel Train',
    description:
      'Circular-grained brass gear wheels, blued screws, and jewel-mounted arbors mesh in layered relief so energy travels cleanly from the twin barrels to the regulating organ.',
    detail: '21 Synthetic Ruby Chatons',
    image: studyMovementImg,
    alt: 'Macro documentary view of internal gears, rose-gold bridges, and balance wheel',
    imgClassName: 'object-cover',
  },
  {
    index: '03',
    tag: 'Metallic Finishing',
    title: 'Chamfered Titanium & Gold',
    description:
      'Vertical satin brushing across the bezel and lugs transitions into mirror-polished 45-degree bevels, catching warm bronze reflections along every ridge of the sculpted case.',
    detail: 'Alternating Satin & Anglage',
    image: studyCaseImg,
    alt: 'Close-up of metallic rose-gold case finishing, hollow lugs, and chronograph pushers',
    imgClassName: 'object-cover',
  },
  {
    index: '04',
    tag: 'Strap Detailing',
    title: 'Hand-Stitched Alligator & Weave',
    description:
      'Matte black large-scale alligator leather and fine technical woven straps are hand-sewn with waxed linen thread and fitted flush between the contoured lugs.',
    detail: 'Quick-Release Titanium Tang Buckle',
    image: HERO_WATCH_IMAGE,
    alt: 'Detail of the hand-stitched black alligator leather strap and brushed titanium buckle',
    imgClassName: 'object-cover object-[50%_76%] scale-[1.24]',
  },
];

export const CraftsmanshipSection: React.FC<CraftsmanshipSectionProps> = ({
  posterUrl,
  bandVariant,
  paused = false,
  onOpenCraftModal,
  onOpenConfigurator,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(introRef.current, {
        y: 18,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: introRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      chapterRefs.current.forEach((chapterEl) => {
        if (!chapterEl) return;
        const zoomTarget = chapterEl.querySelector('.cz-craft-zoom');
        const textTarget = chapterEl.querySelector('.cz-craft-copy');

        if (zoomTarget) {
          gsap.fromTo(
            zoomTarget,
            { scale: 1.08 },
            {
              scale: 1.0,
              ease: 'none',
              scrollTrigger: {
                trigger: chapterEl,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1,
              },
            }
          );
        }

        if (textTarget) {
          gsap.from(textTarget, {
            y: 18,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: chapterEl,
              start: 'top 86%',
              once: true,
            },
          });
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      aria-labelledby="craftsmanship-heading"
      className="relative w-full border-t border-[#EAE2D5]/[0.08] bg-[#080807] text-[#EAE2D5]"
    >
      {/* Documentary Header */}
      <div className="mx-auto max-w-[1440px] px-6 pt-20 pb-14 sm:px-10 sm:pt-24 sm:pb-18 lg:px-14">
        <div
          ref={introRef}
          className="grid grid-cols-1 gap-8 border-b border-[#EAE2D5]/12 pb-10 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <div className="flex items-center gap-4">
              <span className="font-brand text-[11px] uppercase tracking-[0.26em] text-[#C7A77B]">
                Craftsmanship · Savoir-Faire
              </span>
              <span aria-hidden="true" className="h-px w-16 bg-[#9A7250]/60" />
            </div>
            <h2
              id="craftsmanship-heading"
              className="font-editorial mt-4 text-[clamp(2.35rem,4.4vw,4rem)] font-normal uppercase tracking-[0.03em] leading-[1.02] text-[#EAE2D5]"
            >
              ARCHITECTURE IN MOTION.
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col items-start gap-4 lg:items-end">
            <p className="font-ui max-w-[44ch] text-[15px] leading-relaxed text-[#D4CDC2] lg:text-right">
              An intimate documentary study of openworked dial geometry, hand-beveled bridges, internal gear trains, and contoured leathercraft.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onOpenCraftModal}
                className="font-ui border-b border-[#C7A77B]/65 pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#C7A77B] transition-colors hover:border-[#EAE2D5] hover:text-[#EAE2D5] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
              >
                Movement Monograph
              </button>
              <button
                type="button"
                onClick={onOpenConfigurator}
                className="hidden md:inline-flex font-ui border border-[#C7A77B]/55 bg-[#151310] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#C7A77B] transition-colors hover:border-[#C7A77B] hover:bg-[#C7A77B] hover:text-[#080807] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
              >
                Inspect 3D Caliber
              </button>
            </div>
          </div>
        </div>

        {/* 4 Scroll-Zoom Documentary Chapters */}
        <div className="mt-12 space-y-16 sm:space-y-20">
          {CRAFT_CHAPTERS.map((chapter, idx) => {
            const reverse = idx % 2 === 1;
            return (
              <article
                key={chapter.index}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className="grid grid-cols-1 items-center gap-8 border-b border-[#EAE2D5]/[0.06] pb-12 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-14"
              >
                {/* Large Documentary Visual with Scroll Zoom */}
                <div
                  className={`lg:col-span-7 ${
                    reverse ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#EAE2D5]/12 bg-[#151310]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 50%, rgba(154,114,80,0.08) 0%, rgba(8,8,7,0.42) 75%, rgba(8,8,7,0.82) 100%)',
                      }}
                    />
                    <img
                      src={chapter.image}
                      alt={chapter.alt}
                      onLoad={() => ScrollTrigger.refresh()}
                      className={`cz-craft-zoom h-full w-full will-change-transform ${chapter.imgClassName}`}
                    />
                    <span className="font-ui pointer-events-none absolute bottom-4 left-5 z-20 bg-[#080807]/85 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#C7A77B]">
                      {chapter.index} · {chapter.tag}
                    </span>
                  </div>
                </div>

                {/* Documentary Editorial Copy */}
                <div
                  className={`cz-craft-copy lg:col-span-5 ${
                    reverse ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-[#C7A77B]">
                    <span className="tabular-nums">{chapter.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{chapter.tag}</span>
                  </div>
                  <h3 className="font-editorial mt-3 text-3xl sm:text-[2.5rem] font-normal leading-[1.06] text-[#EAE2D5]">
                    {chapter.title}
                  </h3>
                  <p className="font-ui mt-4 max-w-[46ch] text-base leading-[1.75] text-[#D4CDC2]">
                    {chapter.description}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE2D5]/12 pt-4">
                    <span className="font-ui text-[13px] font-medium uppercase tracking-[0.14em] text-[#EAE2D5]">
                      {chapter.detail}
                    </span>
                    <button
                      type="button"
                      onClick={onOpenCraftModal}
                      className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-[#C7A77B] transition-colors hover:text-[#EAE2D5] cursor-pointer"
                    >
                      Atelier Specs →
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Mechanical Components: Scroll-Driven Exploded Caliber Sequence */}
      <WatchAssemblySection />

      {/* Complete Inside View: Pinned 3D Camera Zoom Into the Openworked Caliber */}
      <JourneyInsideTimeSection
        posterUrl={posterUrl}
        bandVariant={bandVariant}
        paused={paused}
        onOpenConfigurator={onOpenConfigurator}
      />
    </section>
  );
};
