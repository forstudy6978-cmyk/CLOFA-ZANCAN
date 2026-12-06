/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CollectionSection } from './components/CollectionSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { BrandStorySection } from './components/BrandStorySection';
import { FinalCtaFooter } from './components/FinalCtaFooter';
import { ProductDrawer, CartItem } from './components/ProductDrawer';
import { InfoModal, ActiveModalType } from './components/InfoModal';
import { WATCH_COLLECTION, WatchModel } from './data/watches';
import { BandVariant } from './three/WatchModelBuilder';
import { Watch3DProvider, Watch3DSlot } from './components/Watch3DProvider';
import { WatchConfiguratorModal } from './components/WatchConfiguratorModal';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'product' | 'bag'>('product');
  const [configuratorOpen, setConfiguratorOpen] = useState(false);
  const [selectedWatch, setSelectedWatch] = useState<WatchModel>(WATCH_COLLECTION[0]);
  const [bandVariant, setBandVariant] = useState<BandVariant>('woven');
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const pageProgress = clamp01(window.scrollY / maxScroll);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${pageProgress.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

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
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const active3DSlot: Watch3DSlot = configuratorOpen
    ? 'configurator'
    : drawerOpen && drawerTab === 'product' && bandVariant === 'steel'
      ? 'drawer'
      : 'hero';

  return (
    <Watch3DProvider activeSlot={active3DSlot} bandVariant={bandVariant}>
      <div className="min-h-screen w-full bg-[#080807] text-[#EAE2D5]">
        {/* Thin Minimal Scroll Progress Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-[#EAE2D5]/[0.05]"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#C7A77B]/85"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Navigation */}
        <Navbar
          onOpenModal={setActiveModal}
          onOpenBag={handleOpenBag}
          onOpenConfigurator={() => setConfiguratorOpen(true)}
          cartCount={cartCount}
        />

        <main>
          {/* 1. Cinematic Hero Section (Immediate Visibility + GSAP Sequence + ScrollTrigger Film Push) */}
          <HeroSection
            featuredWatch={WATCH_COLLECTION[0]}
            onDiscoverWatch={() => scrollToSection('collection')}
            onInspectWatch={handleOpenProduct}
            onOpenConfigurator={() => setConfiguratorOpen(true)}
          />

          {/* 2. Collection Section: THE ART OF PRECISION. */}
          <CollectionSection
            watches={WATCH_COLLECTION}
            onExploreWatch={handleOpenProduct}
            onOpenConfigurator={() => setConfiguratorOpen(true)}
          />

          {/* 3. Craftsmanship Section: Documentary Mechanics, Exploded Assembly & 3D Inside View */}
          <CraftsmanshipSection
            posterUrl={WATCH_COLLECTION[0].image}
            bandVariant={bandVariant}
            paused={configuratorOpen || drawerOpen}
            onOpenCraftModal={() => setActiveModal('craftsmanship')}
            onOpenConfigurator={() => setConfiguratorOpen(true)}
          />

          {/* 4. Brand Story Section: BEYOND THE MEASURE OF TIME. */}
          <BrandStorySection onOpenStoryModal={() => setActiveModal('about')} />
        </main>

        {/* 5. Final CTA & Minimal Footer */}
        <FinalCtaFooter
          onExploreCollection={() => scrollToSection('collection')}
          onNavigateSection={scrollToSection}
          onOpenModal={setActiveModal}
        />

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
          watch={selectedWatch}
          bandVariant={bandVariant}
          onBandVariantChange={setBandVariant}
          onEnquireConfiguration={handleEnquireConfiguration}
        />
      </div>
    </Watch3DProvider>
  );
}
