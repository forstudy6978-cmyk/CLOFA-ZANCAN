import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { WatchModel } from '../data/watches';

gsap.registerPlugin(ScrollTrigger);

interface CollectionSectionProps {
  watches: WatchModel[];
  onExploreWatch: (watch: WatchModel) => void;
  onOpenConfigurator: () => void;
}

export const CollectionSection: React.FC<CollectionSectionProps> = ({
  watches,
  onExploreWatch,
  onOpenConfigurator,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLDivElement | null>(null);
  const cardsRef = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: headingRef.current,
          start: 'top 84%',
          once: true,
        },
      });

      cardsRef.current.forEach((card, index) => {
        if (!card) return;
        const img = card.querySelector('.cz-collection-media');

        gsap.from(card, {
          y: 36,
          opacity: 0,
          duration: 0.95,
          delay: index * 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            once: true,
          },
        });

        if (img) {
          gsap.fromTo(
            img,
            { yPercent: -3 },
            {
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1,
              },
            }
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="collection"
      ref={sectionRef}
      aria-labelledby="collection-heading"
      className="relative w-full border-t border-[#EAE2D5]/[0.08] bg-[#080807] text-[#EAE2D5]"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-24 sm:px-10 sm:py-28 lg:px-14 lg:py-36">
        {/* Editorial Section Header */}
        <div
          ref={headingRef}
          className="flex flex-col gap-6 border-b border-[#EAE2D5]/10 pb-10 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <div className="flex items-center gap-4">
              <span className="font-brand text-[11px] uppercase tracking-[0.26em] text-[#C7A77B]">
                The Collection
              </span>
              <span aria-hidden="true" className="h-px w-14 bg-[#9A7250]/60" />
            </div>
            <h2
              id="collection-heading"
              className="font-editorial mt-4 text-[clamp(2.35rem,4.5vw,4.15rem)] font-normal uppercase tracking-[0.03em] leading-[1.0] text-[#EAE2D5]"
            >
              THE ART OF PRECISION.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <p className="font-ui max-w-[40ch] text-sm leading-relaxed text-[#88827B] md:text-right">
              Three architectural skeleton timepieces sculpted in dark titanium and 18k rose gold, finished by hand in small numbered editions.
            </p>
            <button
              type="button"
              onClick={onOpenConfigurator}
              className="font-ui border-b border-[#C7A77B]/50 pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#C7A77B] transition-colors hover:border-[#EAE2D5] hover:text-[#EAE2D5] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              Launch 3D Studio Configurator
            </button>
          </div>
        </div>

        {/* 3 Luxury Watch Presentations */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {watches.slice(0, 3).map((watch, idx) => (
            <article
              key={watch.id}
              ref={(el) => {
                cardsRef.current[idx] = el;
              }}
              className="group flex flex-col justify-between border border-[#EAE2D5]/10 bg-[#151310] transition-colors duration-300 hover:border-[#C7A77B]/40"
            >
              {/* Large Product Image Stage */}
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#EAE2D5]/[0.08] bg-[#0B0A09]">
                  {/* Warm Bronze Backlight Glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 52%, rgba(154,114,80,0.22) 0%, rgba(21,19,16,0.25) 52%, rgba(8,8,7,0.95) 85%)',
                    }}
                  />

                  <img
                    src={watch.image}
                    alt={`${watch.name} — ${watch.subtitle}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className={`cz-collection-media relative z-10 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
                      watch.imageMode === 'cutout'
                        ? 'object-contain p-5 sm:p-7 drop-shadow-[0_18px_32px_rgba(0,0,0,0.85)]'
                        : 'object-cover'
                    }`}
                  />

                  {/* Subtle Reference Watermark Top-Left (Clean Unboxed Text) */}
                  <div className="pointer-events-none absolute left-5 top-4 z-20 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#C7A77B]/85">
                    <span>{watch.reference}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#EAE2D5]/65">{watch.caliber}</span>
                  </div>
                </div>

                {/* Editorial Details */}
                <div className="px-6 pt-6 sm:px-8 sm:pt-7">
                  <p className="font-ui text-[11px] font-medium uppercase tracking-[0.2em] text-[#9A7250]">
                    {watch.collection}
                  </p>
                  <h3 className="font-editorial mt-2 text-2xl sm:text-[1.85rem] font-normal tracking-[0.02em] leading-tight text-[#EAE2D5]">
                    {watch.name}
                  </h3>
                  <p className="font-ui mt-3 text-sm leading-relaxed text-[#88827B]">
                    {watch.description}
                  </p>
                </div>
              </div>

              {/* Price & Explore CTA Baseline */}
              <div className="mt-7 flex items-center justify-between gap-4 border-t border-[#EAE2D5]/[0.08] px-6 py-5 sm:px-8">
                <div>
                  <span className="font-ui block text-[10px] uppercase tracking-[0.18em] text-[#88827B]">
                    Atelier Price
                  </span>
                  <span className="font-editorial mt-0.5 block text-xl font-medium tabular-nums tracking-wide text-[#EAE2D5]">
                    {watch.price}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onExploreWatch(watch)}
                  className="font-ui inline-flex items-center gap-2.5 border border-[#C7A77B]/45 bg-transparent px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#EAE2D5] transition-colors duration-200 hover:border-[#C7A77B] hover:bg-[#C7A77B] hover:text-[#080807] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C7A77B]"
                >
                  <span>Explore</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
