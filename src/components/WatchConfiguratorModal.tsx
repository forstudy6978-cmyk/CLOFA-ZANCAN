import React, { useEffect, useRef } from 'react';
import { X, Plus, Minus, RotateCcw, Check, ArrowRight } from 'lucide-react';
import { BAND_OPTIONS, WatchModel } from '../data/watches';
import { BandVariant } from '../three/WatchModelBuilder';
import { useWatch3D, Watch3DViewport } from './Watch3DProvider';

interface WatchConfiguratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  watch: WatchModel;
  bandVariant: BandVariant;
  onBandVariantChange: (variant: BandVariant) => void;
  onEnquireConfiguration: (watch: WatchModel, bandLabel: string) => void;
}

export const WatchConfiguratorModal: React.FC<WatchConfiguratorModalProps> = ({
  isOpen,
  onClose,
  watch,
  bandVariant,
  onBandVariantChange,
  onEnquireConfiguration,
}) => {
  const {
    zoomPercent,
    canZoomIn,
    canZoomOut,
    fallbackActive,
    zoomIn,
    zoomOut,
    resetView,
    nudgeRotation,
  } = useWatch3D();

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;

    skipFocusRestoreRef.current = false;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;

      switch (e.key) {
        case '+':
        case '=':
          e.preventDefault();
          zoomIn();
          break;
        case '-':
        case '_':
          e.preventDefault();
          zoomOut();
          break;
        case 'r':
        case 'R':
        case '0':
          e.preventDefault();
          resetView();
          break;
        case 'ArrowLeft':
        case 'ArrowRight':
        case 'ArrowUp':
        case 'ArrowDown':
          // Preserve native arrow-key navigation inside the band radiogroup
          if (target?.closest('[role="radiogroup"]')) return;
          e.preventDefault();
          if (e.key === 'ArrowLeft') nudgeRotation(-0.22, 0);
          if (e.key === 'ArrowRight') nudgeRotation(0.22, 0);
          if (e.key === 'ArrowUp') nudgeRotation(0, -0.18);
          if (e.key === 'ArrowDown') nudgeRotation(0, 0.18);
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (!skipFocusRestoreRef.current) {
        previousFocusRef.current?.focus?.();
      }
    };
  }, [isOpen, onClose, zoomIn, zoomOut, resetView, nudgeRotation]);

  if (!isOpen) return null;

  const activeBand =
    BAND_OPTIONS.find((opt) => opt.id === bandVariant) ?? BAND_OPTIONS[0];

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        e.stopPropagation();
        nudgeRotation(-0.22, 0);
        break;
      case 'ArrowRight':
        e.preventDefault();
        e.stopPropagation();
        nudgeRotation(0.22, 0);
        break;
      case 'ArrowUp':
        e.preventDefault();
        e.stopPropagation();
        nudgeRotation(0, -0.18);
        break;
      case 'ArrowDown':
        e.preventDefault();
        e.stopPropagation();
        nudgeRotation(0, 0.18);
        break;
      case '+':
      case '=':
        e.preventDefault();
        e.stopPropagation();
        zoomIn();
        break;
      case '-':
      case '_':
        e.preventDefault();
        e.stopPropagation();
        zoomOut();
        break;
      case 'r':
      case 'R':
      case '0':
        e.preventDefault();
        e.stopPropagation();
        resetView();
        break;
    }
  };

  const watchAlt =
    bandVariant === 'steel'
      ? `${watch.name} interactive 3D configurator with brushed steel link bracelet. Use arrow keys to rotate, plus and minus to zoom, and R to reset.`
      : `${watch.name} interactive 3D configurator with black textured woven strap. Use arrow keys to rotate, plus and minus to zoom, and R to reset.`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="configurator-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-[100dvh] sm:h-auto max-h-[100dvh] sm:max-h-[92vh] w-full max-w-[1220px] flex-col overflow-hidden border-0 sm:border sm:border-white/15 bg-[#0A0A0A] text-[#F4F1EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Studio Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/12 bg-[#0E0E10] px-4 py-3 sm:px-7 sm:py-4">
          <div>
            <p className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-[#E4B889]">
              3D Watch Configurator
            </p>
            <h2
              id="configurator-title"
              className="font-editorial mt-0.5 text-xl sm:text-2xl font-normal tracking-[0.02em] text-[#F4F1EA]"
            >
              {watch.name}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close 3D watch configurator"
            className="font-ui inline-flex items-center gap-1.5 rounded-[4px] border border-white/25 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#F4F1EA] transition-colors hover:border-[#F4F1EA] hover:bg-[#F4F1EA] hover:text-[#0A0A0A] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B889]"
          >
            <span>Close</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12 lg:overflow-hidden">
          {/* Left/Center Unobstructed 3D Studio Viewport */}
          <div className="relative flex flex-col justify-between bg-[#0A0A0A] lg:col-span-7 xl:col-span-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(212,163,115,0.09),rgba(10,10,10,0)_62%)]"
            />

            <div className="relative h-[38dvh] min-h-[250px] max-h-[340px] sm:h-[46vh] sm:max-h-none lg:h-[68vh] lg:min-h-[480px] w-full">
              <Watch3DViewport
                slot="configurator"
                posterUrl={watch.image}
                alt={watchAlt}
                interactiveHint
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                className="focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E4B889]"
              />

              {/* Compact Bottom-Centered View Controls Dock */}
              <div className="pointer-events-none absolute inset-x-0 bottom-2.5 sm:bottom-4 flex flex-col items-center gap-1.5 sm:gap-2 px-3 sm:px-4">
                <div
                  className="pointer-events-auto flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-[#121215]/95 px-2.5 py-1.5 shadow-lg"
                  role="toolbar"
                  aria-label="3D view zoom and reset controls"
                >
                  <button
                    type="button"
                    onClick={zoomOut}
                    disabled={!canZoomOut || fallbackActive}
                    aria-label="Zoom out"
                    className="flex h-8 w-8 items-center justify-center rounded-[3px] text-[#F4F1EA] transition-colors hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B889]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>

                  <span
                    className="font-ui min-w-[3.2rem] text-center text-xs font-medium tabular-nums text-neutral-200"
                    aria-live="polite"
                  >
                    {zoomPercent}%
                  </span>

                  <button
                    type="button"
                    onClick={zoomIn}
                    disabled={!canZoomIn || fallbackActive}
                    aria-label="Zoom in"
                    className="flex h-8 w-8 items-center justify-center rounded-[3px] text-[#F4F1EA] transition-colors hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B889]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>

                  <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/15" />

                  <button
                    type="button"
                    onClick={resetView}
                    disabled={fallbackActive}
                    aria-label="Reset 3D view"
                    className="font-ui inline-flex h-8 items-center gap-1.5 rounded-[3px] px-2.5 text-xs font-medium uppercase tracking-[0.08em] text-neutral-200 transition-colors hover:bg-white/10 hover:text-[#E4B889] disabled:opacity-35 disabled:pointer-events-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E4B889]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <p className="font-ui sm:hidden text-center text-[11px] text-neutral-300">
                  Drag to rotate · Pinch to zoom
                </p>
                <p className="font-ui hidden sm:block text-center text-xs text-neutral-300">
                  Drag or use arrow keys to rotate · Scroll, pinch, or +/− to zoom · R to reset
                </p>
              </div>
            </div>
          </div>

          {/* Right Configuration Panel */}
          <div className="flex flex-col justify-between gap-4 sm:gap-6 border-t border-white/12 bg-[#101012] p-4 sm:p-7 lg:col-span-5 lg:border-l lg:border-t-0 lg:overflow-y-auto xl:col-span-4">
            <div className="space-y-4 sm:space-y-6">
              {/* Strap / Bracelet Selection */}
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-ui text-xs font-semibold uppercase tracking-[0.16em] text-[#E4B889]">
                    Band Selection
                  </p>
                  <span className="font-ui text-xs text-neutral-300">
                    {activeBand.shortLabel}
                  </span>
                </div>

                <div
                  className="mt-3 grid grid-cols-1 gap-2.5"
                  role="radiogroup"
                  aria-label="Watch band options"
                >
                  {BAND_OPTIONS.map((opt) => {
                    const active = bandVariant === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onBandVariantChange(opt.id)}
                        className={`flex items-center justify-between gap-3 rounded-[4px] border px-4 py-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B889] ${
                          active
                            ? 'border-[#E4B889] bg-[#191612] text-[#F4F1EA]'
                            : 'border-white/15 bg-transparent text-neutral-200 hover:border-white/35'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className={`mt-1 h-4 w-4 shrink-0 rounded-full border ${
                              opt.id === 'steel'
                                ? 'border-neutral-300 bg-gradient-to-br from-neutral-200 via-neutral-400 to-neutral-600'
                                : 'border-neutral-500 bg-gradient-to-br from-neutral-700 via-neutral-900 to-black'
                            }`}
                          />
                          <div>
                            <span className="font-ui block text-sm font-medium text-[#F4F1EA]">
                              {opt.label}
                            </span>
                            <span className="font-ui mt-0.5 block text-xs leading-snug text-neutral-300">
                              {opt.note}
                            </span>
                          </div>
                        </div>
                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-[#E4B889]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Configuration Summary */}
              <div
                aria-label="Selected configuration"
                className="rounded-[4px] border border-white/12 bg-[#0A0A0A]/85 p-4"
              >
                <p className="font-ui text-xs font-semibold uppercase tracking-[0.14em] text-[#E4B889]">
                  Selected configuration
                </p>
                <dl className="mt-3 divide-y divide-white/10 text-[13px]">
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-neutral-300 shrink-0">Model</dt>
                    <dd className="text-right font-medium text-[#F4F1EA]">
                      {watch.name}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-neutral-300 shrink-0">Case &amp; Dial</dt>
                    <dd className="text-right font-medium text-[#F4F1EA]">
                      Rose-gold tone · Openworked
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <dt className="text-neutral-300 shrink-0">Selected Band</dt>
                    <dd
                      data-testid="selected-band-summary"
                      className="text-right font-medium text-[#E4B889]"
                    >
                      {activeBand.label}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Bottom CTA & Concept Note */}
            <div className="space-y-3 border-t border-white/12 pt-5">
              <button
                type="button"
                onClick={() => {
                  skipFocusRestoreRef.current = true;
                  onEnquireConfiguration(watch, activeBand.label);
                }}
                className="font-ui flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#F4F1EA] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0A0A0A] transition-colors hover:bg-[#E4B889] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E4B889]"
              >
                <span>Enquire about this configuration</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <p className="font-ui text-center text-xs leading-relaxed text-neutral-300">
                Portfolio horology concept · No pricing or commercial checkout.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
