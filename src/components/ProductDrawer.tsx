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
          ? 'pointer-events-auto bg-[#080807]/75 opacity-100 backdrop-blur-sm'
          : 'pointer-events-none bg-[#080807]/0 opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Timepiece dossier and enquiry list"
      onClick={onClose}
    >
      <div
        className={`relative flex h-full w-full max-w-lg flex-col border-l border-[#EAE2D5]/12 bg-[#080807] text-[#EAE2D5] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE2D5]/10 px-6 py-5">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('product');
                setOrderPlaced(false);
              }}
              className={`font-ui text-xs font-medium uppercase tracking-[0.16em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'product'
                  ? 'text-[#C7A77B] underline underline-offset-8 decoration-1'
                  : 'text-[#C9C1B5] hover:text-[#EAE2D5]'
              }`}
            >
              Timepiece
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bag')}
              className={`font-ui flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'bag'
                  ? 'text-[#C7A77B] underline underline-offset-8 decoration-1'
                  : 'text-[#C9C1B5] hover:text-[#EAE2D5]'
              }`}
            >
              <span>Enquiry List</span>
              <span className="tabular-nums text-[#C9C1B5]">({totalCount})</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timepiece drawer"
            className="font-ui inline-flex items-center gap-1.5 border border-[#EAE2D5]/20 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#EAE2D5] transition-colors hover:border-[#C7A77B] hover:text-[#C7A77B] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C7A77B]"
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
                <>
                  <div className="hidden md:flex flex-col items-center justify-center border border-[#EAE2D5]/12 bg-[#151310] p-4">
                    <div className="h-60 w-full">
                      <Watch3DViewport
                        slot="drawer"
                        posterUrl={selectedWatch.image}
                        alt={`${selectedWatch.name} with brushed titanium link bracelet 3D configuration`}
                      />
                    </div>
                    <p className="font-ui mt-2 text-center text-xs leading-snug text-[#D2CBC0]">
                      Interactive 3D bracelet configuration · Studio photos show signature strap.
                    </p>
                  </div>
                  <div className="md:hidden relative flex flex-col items-center justify-center overflow-hidden border border-[#EAE2D5]/12 bg-[#151310] p-6">
                    <img
                      src={selectedWatch.image}
                      alt={`${selectedWatch.name} — ${activeBandOption.label}`}
                      referrerPolicy="no-referrer"
                      className={`relative z-10 h-56 w-full ${
                        selectedWatch.imageMode === 'cutout'
                          ? 'object-contain'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                </>
              ) : (
                <div className="relative flex flex-col items-center justify-center overflow-hidden border border-[#EAE2D5]/12 bg-[#151310] p-6">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 50%, rgba(154,114,80,0.2) 0%, rgba(21,19,16,0) 70%)',
                    }}
                  />
                  <img
                    src={selectedWatch.image}
                    alt={`${selectedWatch.name} — ${selectedWatch.strapStyle}`}
                    referrerPolicy="no-referrer"
                    className={`relative z-10 h-60 w-full ${
                      selectedWatch.imageMode === 'cutout'
                        ? 'object-contain'
                        : 'object-cover'
                    }`}
                  />
                </div>
              )}

              {onOpenConfigurator && (
                <button
                  type="button"
                  onClick={onOpenConfigurator}
                  className="hidden md:flex font-ui w-full items-center justify-center gap-2 border border-[#C7A77B]/55 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#C7A77B] transition-colors hover:border-[#C7A77B] hover:bg-[#C7A77B] hover:text-[#080807] cursor-pointer"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Open Interactive 3D Configurator</span>
                </button>
              )}

              <div>
                <p className="font-brand text-[11px] uppercase tracking-[0.2em] text-[#C7A77B]">
                  {selectedWatch.reference} · {selectedWatch.collection}
                </p>
                <div className="mt-2 flex items-baseline justify-between gap-4">
                  <h2 className="font-editorial text-3xl font-normal tracking-wide text-[#EAE2D5]">
                    {selectedWatch.name}
                  </h2>
                  <span className="font-editorial text-xl tabular-nums text-[#C7A77B] whitespace-nowrap">
                    {selectedWatch.price}
                  </span>
                </div>
                <p className="font-ui mt-3 text-[15px] leading-relaxed text-[#D4CDC2]">
                  {selectedWatch.description}
                </p>
              </div>

              {/* Band Configuration Selector */}
              <div className="border-t border-[#EAE2D5]/10 pt-5">
                <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-[#C7A77B]">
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
                            ? 'border-[#C7A77B] bg-[#151310] text-[#EAE2D5]'
                            : 'border-[#EAE2D5]/12 bg-transparent text-[#EAE2D5]/80 hover:border-[#EAE2D5]/30'
                        }`}
                      >
                        <div>
                          <span className="block text-[13px] font-medium">{opt.label}</span>
                          <span className="mt-0.5 block text-xs text-[#C9C1B5]">
                            {opt.note}
                          </span>
                        </div>
                        {active && <Check className="h-4 w-4 shrink-0 text-[#C7A77B]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Visible Design Details */}
              <div className="border-t border-[#EAE2D5]/10 pt-5">
                <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-[#C7A77B]">
                  Horological Specifications
                </p>
                <dl className="mt-3 divide-y divide-[#EAE2D5]/10 text-[13px]">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#C9C1B5] shrink-0">Caliber</dt>
                    <dd className="font-medium text-right text-[#EAE2D5]">
                      {selectedWatch.caliber} · {selectedWatch.powerReserve}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#C9C1B5] shrink-0">Case &amp; Bezel</dt>
                    <dd className="font-medium text-right text-[#EAE2D5]">
                      {selectedWatch.caseFinish}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#C9C1B5] shrink-0">Dial</dt>
                    <dd className="font-medium text-right text-[#EAE2D5]">
                      {selectedWatch.dialArchitecture}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#C9C1B5] shrink-0">Architecture</dt>
                    <dd className="font-medium text-right text-[#EAE2D5]">
                      {selectedWatch.visibleComplications}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-[#C9C1B5] shrink-0">Band</dt>
                    <dd className="font-medium text-right text-[#EAE2D5]">
                      {activeBandOption.label}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          ) : orderPlaced ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center border border-[#C7A77B] bg-[#151310] text-[#C7A77B]">
                <Check className="h-6 w-6" />
              </div>
              <h3 className="font-editorial mt-5 text-3xl font-normal text-[#EAE2D5]">
                Private Enquiry Registered
              </h3>
              <p className="font-ui mt-2 max-w-sm text-sm leading-relaxed text-[#D4CDC2]">
                Thank you, {clientName}. Your atelier request for {clientEmail} has been recorded. A CLOFA ZANCAN specialist will prepare your private dossier.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(false);
                  setActiveTab('product');
                }}
                className="font-ui mt-6 border border-[#C7A77B] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#C7A77B] transition-colors hover:bg-[#C7A77B] hover:text-[#080807] cursor-pointer"
              >
                Return to Timepiece
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <Bookmark className="h-8 w-8 text-[#C7A77B]" strokeWidth={1.5} />
              <p className="font-editorial mt-4 text-2xl text-[#EAE2D5]">
                Your enquiry list is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#D4CDC2]">
                Select any timepiece from the collection to add it to your private consultation list.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('product')}
                className="font-ui mt-6 border border-[#C7A77B] bg-[#C7A77B] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#080807] transition-colors hover:bg-[#EAE2D5] cursor-pointer"
              >
                Inspect Featured Piece
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-[#EAE2D5]/10">
                {cart.map((item) => (
                  <li
                    key={`${item.watch.id}-${item.strapOption}`}
                    className="flex items-start gap-4 py-4"
                  >
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-[#EAE2D5]/10 bg-[#151310] p-2">
                      <img
                        src={item.watch.image}
                        alt={item.watch.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="font-editorial text-lg font-normal text-[#EAE2D5]">
                          {item.watch.name}
                        </p>
                        <span className="font-ui text-xs tabular-nums text-[#C7A77B]">
                          {item.watch.price}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#D2CBC0]">{item.strapOption}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-[#EAE2D5]/20">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => onUpdateQty(item.watch.id, item.strapOption, -1)}
                            className="flex h-7 w-7 items-center justify-center text-[#EAE2D5] transition-colors hover:bg-[#151310] cursor-pointer"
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
                            className="flex h-7 w-7 items-center justify-center text-[#EAE2D5] transition-colors hover:bg-[#151310] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="font-ui text-[11px] uppercase tracking-[0.14em] text-[#C7A77B]">
                          {item.watch.reference}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleCheckout} className="space-y-3 border-t border-[#EAE2D5]/10 pt-5">
                <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-[#C7A77B]">
                  Request Private Salon Viewing
                </p>
                <p className="text-xs leading-relaxed text-[#D2CBC0]">
                  Register your details to receive availability and allocation documentation for the selected pieces.
                </p>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full border border-[#EAE2D5]/20 bg-[#151310] px-3.5 py-2.5 text-sm text-[#EAE2D5] placeholder:text-[#A8A095] focus:border-[#C7A77B] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="Email Address"
                  className="w-full border border-[#EAE2D5]/20 bg-[#151310] px-3.5 py-2.5 text-sm text-[#EAE2D5] placeholder:text-[#A8A095] focus:border-[#C7A77B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-ui mt-2 flex w-full items-center justify-center gap-2 border border-[#C7A77B] bg-[#C7A77B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#080807] transition-colors hover:bg-[#EAE2D5] cursor-pointer"
                >
                  <span>Submit Allocation Enquiry</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA for Product Tab */}
        {activeTab === 'product' && (
          <div className="border-t border-[#EAE2D5]/10 px-6 py-4">
            <button
              type="button"
              onClick={() => {
                onAddToCart(selectedWatch, activeBandOption.label);
                setActiveTab('bag');
              }}
              className="font-ui flex w-full items-center justify-center gap-2 border border-[#C7A77B] bg-[#C7A77B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#080807] transition-colors hover:bg-[#EAE2D5] cursor-pointer"
            >
              <span>Add to Enquiry List</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
