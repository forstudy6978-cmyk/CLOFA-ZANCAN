import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { ClofaStarEmblem } from './Navbar';
import { ActiveModalType } from './InfoModal';

gsap.registerPlugin(ScrollTrigger);

interface FinalCtaFooterProps {
  onExploreCollection: () => void;
  onNavigateSection: (id: string) => void;
  onOpenModal: (modal: ActiveModalType) => void;
}

export const FinalCtaFooter: React.FC<FinalCtaFooterProps> = ({
  onExploreCollection,
  onNavigateSection,
  onOpenModal,
}) => {
  const ctaRef = useRef<HTMLElement | null>(null);
  const ctaInnerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = ctaRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(ctaInnerRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: ctaInnerRef.current,
          start: 'top 84%',
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Final Editorial CTA */}
      <section
        ref={ctaRef}
        aria-labelledby="final-cta-heading"
        className="relative w-full overflow-hidden border-t border-[#EAE2D5]/[0.08] bg-[#080807] text-[#EAE2D5]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 60% at 50% 50%, rgba(154,114,80,0.14) 0%, rgba(21,19,16,0.3) 45%, rgba(8,8,7,0.96) 80%)',
          }}
        />

        <div
          ref={ctaInnerRef}
          className="relative z-10 mx-auto flex max-w-[1000px] flex-col items-center px-6 py-28 text-center sm:px-10 sm:py-36"
        >
          <ClofaStarEmblem className="h-7 w-7 text-[#C7A77B]" />
          <p className="font-brand mt-6 text-[11px] uppercase tracking-[0.28em] text-[#C7A77B]">
            CLOFA ZANCAN · Haute Horlogerie
          </p>
          <h2
            id="final-cta-heading"
            className="font-editorial mt-5 text-[clamp(2.5rem,5vw,4.5rem)] font-normal uppercase tracking-[0.04em] leading-[1.0] text-[#EAE2D5]"
          >
            TIME IS YOURS TO DEFINE.
          </h2>
          <p className="font-ui mt-5 max-w-[46ch] text-sm sm:text-base leading-relaxed text-[#88827B]">
            Explore our numbered skeleton editions or schedule a private consultation with an atelier specialist.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={onExploreCollection}
              className="font-ui group inline-flex items-center gap-3.5 border border-[#C7A77B] bg-[#C7A77B] px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#080807] transition-colors duration-200 hover:bg-[#EAE2D5] hover:border-[#EAE2D5] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C7A77B]"
            >
              <span>Explore the Collection</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('contact')}
              className="font-ui inline-flex items-center justify-center border border-[#EAE2D5]/30 px-7 py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#EAE2D5] transition-colors duration-200 hover:border-[#C7A77B] hover:text-[#C7A77B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C7A77B]"
            >
              Private Enquiry
            </button>
          </div>
        </div>
      </section>

      {/* Minimal Luxury Footer */}
      <footer className="w-full border-t border-[#EAE2D5]/10 bg-[#080807] text-[#EAE2D5]">
        <div className="mx-auto max-w-[1440px] px-6 py-14 sm:px-10 lg:px-14">
          <div className="flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
            {/* Brand Identity */}
            <div className="flex items-center gap-3.5">
              <ClofaStarEmblem className="h-5 w-5 text-[#C7A77B]" />
              <div>
                <p className="font-brand text-sm uppercase tracking-[0.22em] text-[#EAE2D5]">
                  CLOFA ZANCAN
                </p>
                <p className="font-ui mt-0.5 text-[11px] tracking-[0.14em] text-[#88827B]">
                  Geneva · Milan · Haute Horlogerie
                </p>
              </div>
            </div>

            {/* Minimal Navigation */}
            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center gap-x-8 gap-y-3"
            >
              <button
                type="button"
                onClick={() => onNavigateSection('collection')}
                className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#EAE2D5]/80 transition-colors hover:text-[#C7A77B] whitespace-nowrap cursor-pointer"
              >
                Collection
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('our-story')}
                className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#EAE2D5]/80 transition-colors hover:text-[#C7A77B] whitespace-nowrap cursor-pointer"
              >
                Our Story
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('craftsmanship')}
                className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#EAE2D5]/80 transition-colors hover:text-[#C7A77B] whitespace-nowrap cursor-pointer"
              >
                Craftsmanship
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('contact')}
                className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#EAE2D5]/80 transition-colors hover:text-[#C7A77B] whitespace-nowrap cursor-pointer"
              >
                Contact
              </button>
            </nav>

            {/* Social Links */}
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => onOpenModal('about')}
                className="font-ui text-[11px] uppercase tracking-[0.18em] text-[#88827B] transition-colors hover:text-[#C7A77B] cursor-pointer"
              >
                Instagram
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('services')}
                className="font-ui text-[11px] uppercase tracking-[0.18em] text-[#88827B] transition-colors hover:text-[#C7A77B] cursor-pointer"
              >
                Journal
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('pages')}
                className="font-ui text-[11px] uppercase tracking-[0.18em] text-[#88827B] transition-colors hover:text-[#C7A77B] cursor-pointer"
              >
                Archive
              </button>
            </div>
          </div>

          {/* Bottom Legal Line + Back to Top */}
          <div className="mt-12 flex items-center justify-between gap-4 border-t border-[#EAE2D5]/[0.08] pt-6 text-[11px] text-[#88827B]">
            <p className="font-ui tracking-[0.08em]">
              © 2026 CLOFA ZANCAN · All rights reserved.
            </p>
            <button
              type="button"
              onClick={() => onNavigateSection('top')}
              aria-label="Scroll back to top"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#EAE2D5]/20 text-[#EAE2D5]/80 transition-colors hover:border-[#C7A77B] hover:text-[#C7A77B] cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
};
