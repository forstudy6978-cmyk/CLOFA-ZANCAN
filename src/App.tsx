/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Check } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroStorySection } from './components/HeroStorySection';
import { WatchAssemblySection } from './components/WatchAssemblySection';
import { JourneyInsideTimeSection } from './components/JourneyInsideTimeSection';
import { ReserveSection } from './components/ReserveSection';
import { ProductDrawer, CartItem } from './components/ProductDrawer';
import { InfoModal, ActiveModalType } from './components/InfoModal';
import { BAND_OPTIONS, WATCH_COLLECTION, WatchModel } from './data/watches';
import { BandVariant } from './three/WatchModelBuilder';
import { Watch3DProvider, Watch3DSlot } from './components/Watch3DProvider';
import { WatchConfiguratorModal } from './components/WatchConfiguratorModal';
import studyMovementImg from './assets/images/movement_assembly_macro_1795544035405.jpg';
import studyCaseImg from './assets/images/case_presentation_macro_1795544035684.jpg';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const VISIBLE_DETAILS = [
  {
    label: 'Case & Crown',
    value:
      'Brushed and polished rose-gold tone case with integrated lugs, dual pushers, and fluted crown.',
  },
  {
    label: 'Openworked Dial',
    value:
      'Skeletonized dark mainplate and rose-gold bridges beneath a black minute track with white numerals.',
  },
  {
    label: 'Chronograph & Cage',
    value:
      'Twin exposed subdial registers paired with a 6-o’clock openworked balance cage.',
  },
  {
    label: 'Woven Strap',
    value:
      'Black textured woven strap fitted cleanly between the sculpted rose-gold lugs.',
  },
];

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'product' | 'bag'>('product');
  const [configuratorOpen, setConfiguratorOpen] = useState(false);
  const [selectedWatch, setSelectedWatch] = useState<WatchModel>(WATCH_COLLECTION[0]);
  const [bandVariant, setBandVariant] = useState<BandVariant>('woven');
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [detailProgress, setDetailProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [letterEmail, setLetterEmail] = useState('');
  const [letterSubscribed, setLetterSubscribed] = useState(false);

  const detailRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const updateScrollMetrics = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const pageProgress = clamp01(window.scrollY / maxScroll);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pageProgress.toFixed(4)})`;
      }

      const target = detailRef.current;
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight;
      const startTop = vh * 0.92;
      const endTop = Math.min(vh * 0.16, vh - rect.height);
      const span = Math.max(startTop - endTop, 1);
      const raw = (startTop - rect.top) / span;
      const eased = 1 - Math.pow(1 - clamp01(raw), 2.1);
      setDetailProgress(eased);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollMetrics);
    };

    updateScrollMetrics();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Controlled macro scale & settle so native asset stays crisp and uncropped
  const effectiveMacro = reducedMotion ? 1 : detailProgress;
  const macroScale = 0.96 + effectiveMacro * 0.08;
  const macroTranslateY = reducedMotion ? 0 : 10 - effectiveMacro * 14;
  const macroOpacity = reducedMotion ? 1 : 0.8 + effectiveMacro * 0.2;
  const thumbScale = 0.99 + effectiveMacro * 0.025;

  const handleOpenProduct = (watch: WatchModel) => {
    setSelectedWatch(watch);
    setDrawerTab('product');
    setDrawerOpen(true);
  };

  const handleOpenBag = () => {
    setDrawerTab('bag');
    setDrawerOpen(true);
  };

  const handleAddToCart = (watch: WatchModel, strapOption: string) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.watch.id === watch.id && item.strapOption === strapOption
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { watch, strapOption, quantity: 1 }];
    });
  };

  const handleReserveHold = (watch: WatchModel) => {
    const bandLabel =
      BAND_OPTIONS.find((opt) => opt.id === bandVariant)?.label ??
      BAND_OPTIONS[0].label;
    handleAddToCart(watch, bandLabel);
    setSelectedWatch(watch);
    setDrawerTab('bag');
    setDrawerOpen(true);
  };

  const handleEnquireConfiguration = (watch: WatchModel, bandLabel: string) => {
    setCart((prev) => {
      const exists = prev.some(
        (item) => item.watch.id === watch.id && item.strapOption === bandLabel
      );
      return exists ? prev : [...prev, { watch, strapOption: bandLabel, quantity: 1 }];
    });
    setSelectedWatch(watch);
    setConfiguratorOpen(false);
    setDrawerTab('bag');
    setDrawerOpen(true);
  };

  const handleUpdateQty = (watchId: string, strapOption: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.watch.id === watchId && item.strapOption === strapOption
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLetterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!letterEmail.trim()) return;
    setLetterSubscribed(true);
    setLetterEmail('');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const active3DSlot: Watch3DSlot = configuratorOpen
    ? 'configurator'
    : drawerOpen && drawerTab === 'product' && bandVariant === 'steel'
      ? 'drawer'
      : 'hero';

  return (
    <Watch3DProvider activeSlot={active3DSlot} bandVariant={bandVariant}>
      <div id="top" className="min-h-screen w-full bg-[#0A0A0A] text-[#F4F1EA]">
      {/* Thin Minimal Scroll Progress Indicator */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-white/[0.06]"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[#D4A373]/85"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* ================= NAVIGATION ================= */}
      <Navbar
        onOpenModal={setActiveModal}
        onOpenBag={handleOpenBag}
        cartCount={cartCount}
      />

      {/* ================= ACT 1 & 2: OPENING HERO & CONTINUOUS WATCH STORY ================= */}
      <HeroStorySection
        watch={WATCH_COLLECTION[0]}
        bandVariant={bandVariant}
        onBandVariantChange={setBandVariant}
        onBuyNow={handleOpenProduct}
      />

      {/* ================= ACT 3: EXPLODED ASSEMBLY SEQUENCE ================= */}
      <WatchAssemblySection />

      {/* ================= ACT 3B: JOURNEY INSIDE TIME ================= */}
      <JourneyInsideTimeSection
        posterUrl={WATCH_COLLECTION[0].image}
        bandVariant={bandVariant}
        paused={configuratorOpen || drawerOpen}
      />

      {/* ================= ACT 4: MACRO MOVEMENT & MATERIAL DETAIL ================= */}
      <section
        id="details"
        ref={detailRef}
        aria-labelledby="details-heading"
        className="w-full border-t border-white/[0.08] bg-[#0A0A0A] text-[#F4F1EA]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-10 sm:py-20 md:py-28 lg:px-14">
          <div className="grid grid-cols-1 items-center gap-9 sm:gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Macro Skeleton Movement Close-Up (Sharp, Intentional Framing; non-clickable to prevent accidental drawer open) */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative block w-full max-w-[540px] overflow-hidden border border-white/10 bg-[#101010] aspect-[11/10] p-4 sm:p-6">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_48%_52%,rgba(212,163,115,0.08),rgba(16,16,16,0)_64%)]"
                />
                <img
                  src="/assets/extracted/collection-watch.png"
                  alt="Macro close-up of CLOFA ZANCAN openworked rose-gold skeleton movement, gears, fluted crown, and black woven strap"
                  referrerPolicy="no-referrer"
                  style={{
                    opacity: macroOpacity,
                    transform: `translate3d(0, ${macroTranslateY}px, 0) scale(${macroScale})`,
                    transformOrigin: '48% 55%',
                    willChange: 'transform, opacity',
                  }}
                  className="block h-full w-full object-contain"
                />
              </div>
            </div>

            {/* Right Editorial Copy + Visible Architecture Specs */}
            <div className="lg:col-span-6">
              <p className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-[#E4B889]">
                The Movement
              </p>
              <h2
                id="details-heading"
                className="font-editorial mt-3 text-3xl sm:text-4xl lg:text-[2.85rem] font-normal leading-[1.08] text-[#F4F1EA]"
              >
                Inside, every gear{' '}
                <em className="italic text-[#E4B889]">holds light.</em>
              </h2>
              <p className="font-ui mt-4 max-w-[46ch] text-base leading-relaxed text-neutral-200">
                Brushed rose-gold tone bridges contrast against the dark skeletonized mainplate, allowing the openworked gear train, fluted crown, and black textured woven strap to stand cleanly in relief.
              </p>

              <dl className="mt-9 grid grid-cols-1 gap-x-8 gap-y-6 border-t border-white/15 pt-7 sm:grid-cols-2">
                {VISIBLE_DETAILS.map((item) => (
                  <div key={item.label}>
                    <dt className="font-ui text-xs font-semibold uppercase tracking-[0.12em] text-[#E4B889]">
                      {item.label}
                    </dt>
                    <dd className="font-ui mt-1.5 text-[15px] leading-relaxed text-neutral-200">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-8 sm:mt-9 grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => setConfiguratorOpen(true)}
                  className="font-ui inline-flex w-full sm:w-auto items-center justify-center rounded-[4px] bg-[#F4F1EA] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors hover:bg-[#E4B889] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B889]"
                >
                  Configure Watch
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenProduct(WATCH_COLLECTION[0])}
                  className="font-ui inline-flex w-full sm:w-auto items-center justify-center rounded-[4px] border border-white/30 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F4F1EA] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#0A0A0A] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B889]"
                >
                  Request Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CONCEPT STUDIES ================= */}
      <section
        id="new-collection"
        aria-labelledby="collection-heading"
        className="w-full border-t border-white/[0.08] bg-[#0A0A0A] text-[#F4F1EA]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-10 sm:py-20 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-[#E4B889]">
                Visual Studies
              </p>
              <h2
                id="collection-heading"
                className="font-editorial mt-2 text-3xl sm:text-4xl font-normal uppercase tracking-[0.02em] text-[#F4F1EA]"
              >
                CONCEPT STUDIES
              </h2>
              <p className="font-ui mt-4 max-w-[44ch] text-base leading-relaxed text-neutral-200">
                Focused visual studies examining the rose-gold openworked chronograph across bridge assembly, sculpted lugs, and black textured woven strap detailing.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
              <button
                type="button"
                onClick={() => setActiveModal('craftsmanship')}
                aria-label="View skeleton movement bridge study"
                className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B889]"
              >
                <div className="overflow-hidden border border-white/15 bg-[#141414] aspect-[16/10]">
                  <img
                    src={studyMovementImg}
                    alt="Macro study of brushed rose-gold openworked bridges, exposed interlocking gears, ruby bearings, and balance assembly"
                    referrerPolicy="no-referrer"
                    style={{
                      transform: `scale(${thumbScale})`,
                      willChange: 'transform',
                    }}
                    className="block h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                  />
                </div>
                <p className="font-ui mt-3 text-xs font-medium uppercase tracking-[0.12em] text-neutral-200 group-hover:text-[#E4B889] transition-colors">
                  Movement Assembly
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('showcase')}
                aria-label="View rose-gold case presentation study"
                className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B889]"
              >
                <div className="overflow-hidden border border-white/15 bg-[#141414] aspect-[16/10]">
                  <img
                    src={studyCaseImg}
                    alt="Rose-gold openworked skeleton chronograph with black woven strap resting on a matte black display cushion"
                    referrerPolicy="no-referrer"
                    style={{
                      transform: `scale(${thumbScale})`,
                      willChange: 'transform',
                    }}
                    className="block h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-90"
                  />
                </div>
                <p className="font-ui mt-3 text-xs font-medium uppercase tracking-[0.12em] text-neutral-200 group-hover:text-[#E4B889] transition-colors">
                  Case Presentation
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ACT 5: ENQUIRY CTA & CONCEPT STORY ================= */}
      <ReserveSection
        watch={WATCH_COLLECTION[0]}
        onReserveComplete={handleReserveHold}
        onOpenInquiry={() => setActiveModal('contact')}
      />

      <section
        id="about"
        aria-labelledby="about-heading"
        className="w-full border-t border-white/10 bg-[#0A0A0A] text-[#F4F1EA]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-10 sm:py-20 md:py-24 lg:px-14">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <p className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-[#E4B889]">
                Portfolio Concept
              </p>
              <h2
                id="about-heading"
                className="font-editorial mt-2 text-3xl md:text-4xl font-normal uppercase tracking-[0.02em] text-[#F4F1EA]"
              >
                THE CLOFA ZANCAN CONCEPT
              </h2>
            </div>

            <div className="md:col-span-7 space-y-4">
              <p className="font-ui text-base leading-relaxed text-neutral-200 max-w-[60ch]">
                CLOFA ZANCAN is an independent, fictional horology concept created for portfolio demonstration, pairing dark editorial typography with an openworked rose-gold chronograph design.
              </p>
              <p className="font-ui text-[15px] leading-relaxed text-neutral-300 max-w-[60ch]">
                No commercial brand claims, pricing, awards, or real-world specifications are implied—the focus stays strictly on scroll-driven presentation and exposed mechanical detail.
              </p>
              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => setActiveModal('about')}
                  className="font-ui inline-flex items-center justify-center border border-white/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[#F4F1EA] transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Concept Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SIMPLIFIED EDITORIAL FOOTER & WORDMARK ================= */}
      <footer className="w-full border-t border-white/10 bg-[#0A0A0A] text-[#F4F1EA] overflow-hidden">
        <div className="mx-auto max-w-[1280px] px-6 pt-16 pb-10 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Group 1: Concept Notes */}
            <div className="md:col-span-5">
              <h3 className="font-editorial text-3xl sm:text-[2.15rem] font-normal leading-tight text-[#F4F1EA]">
                Notes on{' '}
                <em className="italic text-[#E4B889]">the concept.</em>
              </h3>
              <p className="font-ui mt-3 text-sm leading-relaxed text-neutral-300 max-w-[38ch]">
                Portfolio demonstration only—no commercial mailing list or storefront checkout.
              </p>

              {letterSubscribed ? (
                <div className="font-ui mt-5 flex items-center gap-2 border-b border-[#E4B889]/70 pb-3 text-sm text-[#E4B889]">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Recorded locally for this concept preview.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleLetterSubmit}
                  className="mt-5 flex max-w-md items-center border-b border-white/30 focus-within:border-[#E4B889]"
                >
                  <input
                    type="email"
                    required
                    value={letterEmail}
                    onChange={(e) => setLetterEmail(e.target.value)}
                    placeholder="Email address"
                    aria-label="Email address for concept preview"
                    className="font-ui w-full bg-transparent py-3 text-sm text-[#F4F1EA] placeholder:text-neutral-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Record email for concept preview"
                    className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/30 text-[#F4F1EA] transition-colors hover:border-white hover:bg-white hover:text-[#0A0A0A] cursor-pointer"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>

            {/* Group 2: Essential Navigation */}
            <div className="md:col-span-3 md:col-start-7">
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-300">
                Navigation
              </p>
              <nav
                aria-label="Footer Navigation"
                className="mt-4 flex flex-col items-start gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection('top')}
                  className="font-ui text-sm text-neutral-200 hover:text-[#E4B889] transition-colors cursor-pointer"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('watch-assembly')}
                  className="font-ui text-sm text-neutral-200 hover:text-[#E4B889] transition-colors cursor-pointer"
                >
                  Exploded Anatomy
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('journey-inside-time')}
                  className="font-ui text-sm text-neutral-200 hover:text-[#E4B889] transition-colors cursor-pointer"
                >
                  Inside Time
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('new-collection')}
                  className="font-ui text-sm text-neutral-200 hover:text-[#E4B889] transition-colors cursor-pointer"
                >
                  Concept Studies
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('services')}
                  className="font-ui text-sm text-neutral-200 hover:text-[#E4B889] transition-colors cursor-pointer"
                >
                  Overview
                </button>
              </nav>
            </div>

            {/* Group 3: Contact & Project Disclosure */}
            <div className="md:col-span-3">
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-300">
                Contact &amp; Project
              </p>
              <p className="font-ui mt-4 text-sm leading-relaxed text-neutral-300">
                Fictional portfolio concept—not offered for commercial sale.
              </p>
              <button
                type="button"
                onClick={() => setActiveModal('contact')}
                className="font-ui mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#F4F1EA] underline underline-offset-4 hover:text-[#E4B889] transition-colors cursor-pointer"
              >
                Send Concept Enquiry
              </button>
            </div>
          </div>

          {/* Oversized Brand-Wordmark Ending */}
          <div className="mt-12 sm:mt-14 border-t border-white/10 pt-6 sm:pt-7 text-center">
            <p
              aria-hidden="true"
              className="font-editorial select-none text-[clamp(1.6rem,7.2vw,8.75rem)] font-normal uppercase tracking-[0.1em] sm:tracking-[0.14em] leading-[0.9] text-[#F4F1EA] whitespace-nowrap"
            >
              CLOFA ZANCAN
            </p>
          </div>

          {/* Bottom Concept Note + Back to Top */}
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-xs text-neutral-300">
            <p className="font-ui tracking-[0.04em]">
              CLOFA ZANCAN · Portfolio Horology Concept
            </p>
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              aria-label="Scroll back to top"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 text-neutral-200 transition-colors hover:border-white hover:text-white cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Drawers & Modals */}
      <ProductDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        selectedWatch={selectedWatch}
        bandVariant={bandVariant}
        onBandVariantChange={setBandVariant}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearCart}
        initialTab={drawerTab}
        onOpenConfigurator={() => {
          setDrawerOpen(false);
          setConfiguratorOpen(true);
        }}
      />

      <InfoModal
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onSelectWatch={handleOpenProduct}
      />

      <WatchConfiguratorModal
        isOpen={configuratorOpen}
        onClose={() => setConfiguratorOpen(false)}
        watch={WATCH_COLLECTION[0]}
        bandVariant={bandVariant}
        onBandVariantChange={setBandVariant}
        onEnquireConfiguration={handleEnquireConfiguration}
      />
      </div>
    </Watch3DProvider>
  );
}
