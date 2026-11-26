import React, { useEffect, useState } from 'react';
import { X, Plus, Minus, Check, Bookmark, ArrowRight, SlidersHorizontal } from 'lucide-react';
import { BAND_OPTIONS, WatchModel } from '../data/watches';
import { BandVariant } from '../three/WatchModelBuilder';
import { Watch3DViewport } from './Watch3DProvider';

export interface CartItem {
  watch: WatchModel;
  strapOption: string;
  quantity: number;
}

interface ProductDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedWatch: WatchModel;
  bandVariant: BandVariant;
  onBandVariantChange: (variant: BandVariant) => void;
  onOpenConfigurator?: () => void;
  cart: CartItem[];
  onAddToCart: (watch: WatchModel, strapOption: string) => void;
  onUpdateQty: (watchId: string, strapOption: string, delta: number) => void;
  onClearCart: () => void;
  initialTab?: 'product' | 'bag';
}

export const ProductDrawer: React.FC<ProductDrawerProps> = ({
  isOpen,
  onClose,
  selectedWatch,
  bandVariant,
  onBandVariantChange,
  onOpenConfigurator,
  cart,
  onAddToCart,
  onUpdateQty,
  onClearCart,
  initialTab = 'product',
}) => {
  const [activeTab, setActiveTab] = useState<'product' | 'bag'>(initialTab);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
    setOrderPlaced(false);
  }, [initialTab, isOpen, selectedWatch.id]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const activeBandOption =
    BAND_OPTIONS.find((opt) => opt.id === bandVariant) ?? BAND_OPTIONS[0];
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim()) return;
    setOrderPlaced(true);
    onClearCart();
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 motion-reduce:transition-none ${
        isOpen
          ? 'pointer-events-auto bg-black/55 opacity-100 backdrop-blur-[2px]'
          : 'pointer-events-none bg-black/0 opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Timepiece details and portfolio enquiry"
      onClick={onClose}
    >
      <div
        className={`relative flex h-full w-full max-w-lg flex-col bg-white text-[#0A0A0A] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-5">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('product');
                setOrderPlaced(false);
              }}
              className={`font-ui text-xs font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'product'
                  ? 'text-[#0A0A0A] underline underline-offset-8 decoration-1'
                  : 'text-neutral-600 hover:text-[#0A0A0A]'
              }`}
            >
              Timepiece
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bag')}
              className={`font-ui flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'bag'
                  ? 'text-[#0A0A0A] underline underline-offset-8 decoration-1'
                  : 'text-neutral-600 hover:text-[#0A0A0A]'
              }`}
            >
              <span>Enquiry List</span>
              <span className="tabular-nums text-neutral-600">({totalCount})</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timepiece enquiry drawer"
            className="font-ui inline-flex items-center gap-1.5 rounded-[4px] border border-neutral-300 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-neutral-800 transition-colors hover:border-[#0A0A0A] hover:text-[#0A0A0A] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A0A0A]"
          >
            <span>Close</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === 'product' ? (
            <div className="space-y-6">
              {isOpen && bandVariant === 'steel' ? (
                <div className="flex flex-col items-center justify-center border border-neutral-200 bg-[#0A0A0A] p-4">
                  <div className="h-60 w-full">
                    <Watch3DViewport
                      slot="drawer"
                      posterUrl={selectedWatch.image}
                      alt={`${selectedWatch.name} with brushed steel link bracelet 3D configuration`}
                    />
                  </div>
                  <p className="font-ui mt-2 text-center text-xs leading-snug text-neutral-300">
                    3D bracelet configuration: Brushed steel link bracelet. Studio photos show the default black woven strap.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center bg-neutral-50 p-6">
                  <img
                    src={selectedWatch.image}
                    alt={`${selectedWatch.name} — Black Textured Woven Strap`}
                    referrerPolicy="no-referrer"
                    className="h-60 w-auto object-contain"
                  />
                </div>
              )}

              {onOpenConfigurator && (
                <button
                  type="button"
                  onClick={onOpenConfigurator}
                  className="font-ui flex w-full items-center justify-center gap-2 border border-neutral-300 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-neutral-50 cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Open Interactive 3D Configurator</span>
                </button>
              )}

              <div>
                <p className="font-ui text-xs font-medium uppercase tracking-[0.14em] text-neutral-600">
                  {selectedWatch.collection} · Portfolio Concept
                </p>
                <div className="mt-2 flex items-baseline justify-between gap-4">
                  <h2 className="font-editorial text-2xl font-medium tracking-tight text-[#0A0A0A]">
                    {selectedWatch.name}
                  </h2>
                </div>
                <p className="font-ui mt-3 text-[15px] leading-relaxed text-neutral-700">
                  {selectedWatch.description}
                </p>
              </div>

              {/* Band Configuration Selector */}
              <div className="border-t border-neutral-200 pt-5">
                <p className="font-ui text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A]">
                  Band Configuration
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5">
                  {BAND_OPTIONS.map((opt) => {
                    const active = bandVariant === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onBandVariantChange(opt.id)}
                        className={`flex items-center justify-between gap-3 border px-4 py-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                            : 'border-neutral-300 bg-white text-[#0A0A0A] hover:border-neutral-500'
                        }`}
                      >
                        <div>
                          <span className="block text-[13px] font-medium">{opt.label}</span>
                          <span
                            className={`mt-0.5 block text-xs ${
                              active ? 'text-neutral-200' : 'text-neutral-600'
                            }`}
                          >
                            {opt.note}
                          </span>
                        </div>
                        {active && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visible Design Details */}
              <div className="border-t border-neutral-200 pt-5">
                <p className="font-ui text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A]">
                  Visible Design Details
                </p>
                <dl className="mt-3 divide-y divide-neutral-200 text-[13px]">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-neutral-600 shrink-0">Case &amp; Bezel</dt>
                    <dd className="font-medium text-right text-[#0A0A0A]">
                      {selectedWatch.caseFinish}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-neutral-600 shrink-0">Dial</dt>
                    <dd className="font-medium text-right text-[#0A0A0A]">
                      {selectedWatch.dialArchitecture}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-neutral-600 shrink-0">Architecture</dt>
                    <dd className="font-medium text-right text-[#0A0A0A]">
                      {selectedWatch.visibleComplications}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-neutral-600 shrink-0">Band</dt>
                    <dd className="font-medium text-right text-[#0A0A0A]">
                      {activeBandOption.label}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : orderPlaced ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0A0A0A] text-white">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="font-editorial mt-5 text-2xl font-medium text-[#0A0A0A]">
                Concept Enquiry Recorded
              </h3>
              <p className="font-ui mt-2 max-w-sm text-[15px] leading-relaxed text-neutral-700">
                Thank you, {clientName}. Your demonstration enquiry for {clientEmail} has been recorded locally. CLOFA ZANCAN is a fictional portfolio concept and no real order or charge was placed.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(false);
                  setActiveTab('product');
                }}
                className="font-ui mt-6 border border-[#0A0A0A] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white cursor-pointer"
              >
                Return to Timepiece
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <Bookmark className="h-8 w-8 text-neutral-400" strokeWidth={1.5} />
              <p className="font-editorial mt-4 text-xl text-[#0A0A0A]">
                Your enquiry list is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-neutral-600">
                Add a timepiece study to preview the interactive portfolio enquiry workflow.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('product')}
                className="font-ui mt-6 bg-[#0A0A0A] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-neutral-800 cursor-pointer"
              >
                Inspect Featured Piece
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-neutral-200">
                {cart.map((item) => (
                  <li
                    key={`${item.watch.id}-${item.strapOption}`}
                    className="flex items-start gap-4 py-4"
                  >
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center bg-neutral-50 p-2">
                      <img
                        src={item.watch.image}
                        alt={item.watch.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-editorial text-base font-medium text-[#0A0A0A]">
                        {item.watch.name}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-600">{item.strapOption}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-neutral-300">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => onUpdateQty(item.watch.id, item.strapOption, -1)}
                            className="flex h-7 w-7 items-center justify-center text-neutral-700 transition-colors hover:bg-neutral-100 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => onUpdateQty(item.watch.id, item.strapOption, 1)}
                            className="flex h-7 w-7 items-center justify-center text-neutral-700 transition-colors hover:bg-neutral-100 cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-ui text-xs uppercase tracking-[0.08em] text-neutral-600">
                          Concept Study
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleCheckout} className="space-y-3 border-t border-neutral-200 pt-5">
                <p className="font-ui text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A]">
                  Request Concept Details
                </p>
                <p className="text-xs leading-relaxed text-neutral-600">
                  CLOFA ZANCAN is a fictional portfolio concept. Submitting this form previews the enquiry workflow locally without placing an order.
                </p>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-neutral-500 focus:border-[#0A0A0A] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm text-[#0A0A0A] placeholder:text-neutral-500 focus:border-[#0A0A0A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-ui mt-2 flex w-full items-center justify-center gap-2 bg-[#0A0A0A] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-neutral-800 cursor-pointer"
                >
                  <span>Send Concept Enquiry</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA for Product Tab */}
        {activeTab === 'product' && (
          <div className="border-t border-neutral-200 px-6 py-4">
            <button
              type="button"
              onClick={() => {
                onAddToCart(selectedWatch, activeBandOption.label);
                setActiveTab('bag');
              }}
              className="font-ui flex w-full items-center justify-center gap-2 bg-[#0A0A0A] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-neutral-800 cursor-pointer"
            >
              <span>Add to Enquiry List</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

