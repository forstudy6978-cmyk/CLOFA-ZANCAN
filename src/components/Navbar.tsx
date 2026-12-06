import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { ActiveModalType } from './InfoModal';

interface NavbarProps {
  onOpenModal: (modal: ActiveModalType) => void;
  onOpenBag: () => void;
  onOpenConfigurator: () => void;
  cartCount: number;
}

export const ClofaStarEmblem: React.FC<{ className?: string }> = ({
  className = 'h-6 w-6',
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Primary vertical and horizontal compass rays */}
    <path
      d="M18 1.5L20.1 15.9L34.5 18L20.1 20.1L18 34.5L15.9 20.1L1.5 18L15.9 15.9L18 1.5Z"
      fill="currentColor"
    />
    {/* Secondary diagonal star rays */}
    <path
      d="M18 8.5L19.3 16.7L27.5 18L19.3 19.3L18 27.5L16.7 19.3L8.5 18L16.7 16.7L18 8.5Z"
      fill="currentColor"
      transform="rotate(45 18 18)"
      opacity="0.72"
    />
    <circle cx="18" cy="18" r="1.4" fill="#080807" />
  </svg>
);

export const Navbar: React.FC<NavbarProps> = ({
  onOpenModal,
  onOpenBag,
  onOpenConfigurator,
  cartCount,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    onOpenModal(null);
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[#EAE2D5]/[0.09] bg-[#080807]/88 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-[#080807]/85 via-[#080807]/45 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 lg:h-[78px] w-full max-w-[1440px] items-center justify-between gap-8 px-6 sm:px-10 lg:px-14">
          {/* Zone 1: Brand Emblem + Wordmark + Thin Hairline Divider */}
          <div className="flex items-center gap-6 shrink-0">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('top');
              }}
              className="group inline-flex items-center gap-3 text-[#EAE2D5] transition-colors duration-200 hover:text-[#C7A77B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              <ClofaStarEmblem className="h-6 w-6 text-[#EAE2D5] transition-transform duration-500 group-hover:rotate-45 group-hover:text-[#C7A77B]" />
              <span className="font-brand text-[15px] sm:text-[17px] font-normal uppercase tracking-[0.22em]">
                CLOFA ZANCAN
              </span>
            </a>
            <span
              aria-hidden="true"
              className="hidden xl:block h-px w-24 2xl:w-36 bg-[#EAE2D5]/20"
            />
          </div>

          {/* Zone 2: Minimal Single-Line Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8 lg:gap-12"
          >
            <button
              type="button"
              onClick={() => scrollToSection('collection')}
              className="font-ui relative py-1.5 text-[11px] font-normal uppercase tracking-[0.24em] text-[#EAE2D5]/80 transition-colors duration-200 hover:text-[#EAE2D5] whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              <span>Collection</span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-px origin-left scale-x-0 bg-[#C7A77B] transition-transform duration-200 group-hover:scale-x-100"
              />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('our-story')}
              className="font-ui relative py-1.5 text-[11px] font-normal uppercase tracking-[0.24em] text-[#EAE2D5]/80 transition-colors duration-200 hover:text-[#EAE2D5] whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              <span>Our Story</span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-px origin-left scale-x-0 bg-[#C7A77B] transition-transform duration-200 group-hover:scale-x-100"
              />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('craftsmanship')}
              className="font-ui relative py-1.5 text-[11px] font-normal uppercase tracking-[0.24em] text-[#EAE2D5]/80 transition-colors duration-200 hover:text-[#EAE2D5] whitespace-nowrap shrink-0 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              <span>Craftsmanship</span>
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-0 right-0 h-px origin-left scale-x-0 bg-[#C7A77B] transition-transform duration-200 group-hover:scale-x-100"
              />
            </button>
          </nav>

          {/* Zone 3: Desktop Studio & Enquire Actions (Hamburger hidden on desktop to avoid redundancy) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenConfigurator}
              className="font-ui hidden md:inline-flex items-center gap-2 border border-[#C7A77B]/55 bg-[#151310]/80 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#C7A77B] transition-colors duration-200 hover:border-[#C7A77B] hover:bg-[#C7A77B] hover:text-[#080807] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              3D Studio
            </button>
            <button
              type="button"
              onClick={onOpenBag}
              className="font-ui hidden md:inline-flex items-center gap-2 border border-[#EAE2D5]/25 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#EAE2D5] transition-colors duration-200 hover:border-[#C7A77B] hover:text-[#C7A77B] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              <span>Enquire{cartCount > 0 ? ` (${cartCount})` : ''}</span>
            </button>

            {/* Mobile-Only Minimal Two-Line Hamburger Menu Trigger */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open atelier navigation menu"
              aria-expanded={menuOpen}
              className="group relative flex h-11 w-11 items-center justify-center text-[#EAE2D5] transition-colors duration-200 hover:text-[#C7A77B] cursor-pointer md:hidden focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
            >
              <span className="flex w-7 flex-col items-end gap-[7px]">
                <span className="block h-px w-7 bg-current transition-transform duration-300 group-hover:translate-x-[-2px]" />
                <span className="block h-px w-7 bg-current transition-transform duration-300 group-hover:translate-x-[2px]" />
              </span>
              {cartCount > 0 && (
                <span className="font-ui absolute right-0.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C7A77B] px-1 text-[9px] font-semibold tabular-nums text-[#080807]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Mobile Slide-Over Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex justify-end bg-[#080807]/75 backdrop-blur-sm md:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile Navigation"
              className="relative flex h-full w-full max-w-md flex-col justify-between border-l border-[#EAE2D5]/12 bg-[#080807] px-8 py-8 text-[#EAE2D5] sm:px-12"
            >
              <div className="flex items-center justify-between border-b border-[#EAE2D5]/10 pb-6">
                <div className="flex items-center gap-3">
                  <ClofaStarEmblem className="h-5 w-5 text-[#C7A77B]" />
                  <span className="font-brand text-sm uppercase tracking-[0.22em] text-[#EAE2D5]">
                    CLOFA ZANCAN
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-10 w-10 items-center justify-center border border-[#EAE2D5]/15 text-[#EAE2D5] transition-colors hover:border-[#C7A77B] hover:text-[#C7A77B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="my-auto flex flex-col gap-5 py-8">
                {[
                  { num: '01', label: 'Collection', action: () => scrollToSection('collection') },
                  { num: '02', label: 'Craftsmanship', action: () => scrollToSection('craftsmanship') },
                  { num: '03', label: 'Our Story', action: () => scrollToSection('our-story') },
                  {
                    num: '04',
                    label: `Enquiry List${cartCount > 0 ? ` (${cartCount})` : ''}`,
                    action: () => {
                      setMenuOpen(false);
                      onOpenBag();
                    },
                  },
                  {
                    num: '05',
                    label: 'Private Concierge',
                    action: () => {
                      setMenuOpen(false);
                      onOpenModal('contact');
                    },
                  },
                ].map((item) => (
                  <button
                    key={item.num}
                    type="button"
                    onClick={item.action}
                    className="group flex items-baseline justify-between border-b border-[#EAE2D5]/10 pb-4 text-left transition-colors hover:border-[#C7A77B]/50 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-ui text-[11px] tabular-nums tracking-[0.18em] text-[#C7A77B]">
                        {item.num}.
                      </span>
                      <span className="font-editorial text-3xl font-normal tracking-wide text-[#EAE2D5] transition-colors group-hover:text-[#C7A77B]">
                        {item.label}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#C9C1B5] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#C7A77B]" />
                  </button>
                ))}
              </nav>

              <div className="border-t border-[#EAE2D5]/10 pt-6 text-xs text-[#D2CBC0]">
                <p className="font-brand uppercase tracking-[0.2em] text-[#C7A77B]">
                  Geneva · Milan
                </p>
                <p className="font-ui mt-2 leading-relaxed">
                  Private salon viewings by appointment. Openworked mechanical timepieces crafted in strictly numbered series.
                </p>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
