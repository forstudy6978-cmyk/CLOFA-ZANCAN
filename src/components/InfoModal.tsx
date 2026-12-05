import React, { useEffect, useState, useMemo } from 'react';
import { X, Search as SearchIcon, Check, ArrowUpRight } from 'lucide-react';
import { WATCH_COLLECTION, ATELIER_SERVICES, WatchModel } from '../data/watches';
import studyMovementImg from '../assets/images/movement_assembly_macro_1795544035405.jpg';
import studyCaseImg from '../assets/images/case_presentation_macro_1795544035684.jpg';

export type ActiveModalType =
  | null
  | 'about'
  | 'services'
  | 'pages'
  | 'contact'
  | 'search'
  | 'craftsmanship'
  | 'showcase';

interface InfoModalProps {
  activeModal: ActiveModalType;
  onClose: () => void;
  onSelectWatch: (watch: WatchModel) => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  activeModal,
  onClose,
  onSelectWatch,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactNotes, setContactNotes] = useState('');

  useEffect(() => {
    if (!activeModal) return;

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
  }, [activeModal, onClose]);

  const filteredWatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return WATCH_COLLECTION;
    return WATCH_COLLECTION.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.collection.toLowerCase().includes(q) ||
        w.subtitle.toLowerCase().includes(q) ||
        w.dialArchitecture.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  if (!activeModal) return null;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim()) return;
    setContactSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080807]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border border-[#EAE2D5]/15 bg-[#080807] p-6 sm:p-9 text-[#EAE2D5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center border border-[#EAE2D5]/15 text-[#88827B] transition-colors hover:border-[#C7A77B] hover:text-[#EAE2D5] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {activeModal === 'about' && (
          <div className="space-y-6 pr-4">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.24em] text-[#C7A77B]">
                Atelier Monograph
              </p>
              <h2 className="font-editorial mt-2 text-3xl sm:text-4xl font-normal tracking-wide text-[#EAE2D5]">
                About CLOFA ZANCAN
              </h2>
            </div>
            <p className="font-ui text-sm sm:text-[15px] leading-relaxed text-[#EAE2D5]/80">
              CLOFA ZANCAN unites nocturnal architectural restraint with openworked Swiss mechanical watchmaking. Every timepiece is built around unobstructed light paths through hand-beveled bridges, twin mainspring barrels, and dark brushed titanium or 18k rose gold.
            </p>
            <div className="grid grid-cols-1 gap-6 border-t border-[#EAE2D5]/12 pt-6 sm:grid-cols-3">
              <div>
                <p className="font-editorial text-2xl font-normal text-[#C7A77B]">312 Parts</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#88827B]">
                  Hand-Finished Architecture
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-normal text-[#C7A77B]">Skeleton Dial</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#88827B]">
                  Exposed Chronograph Train
                </p>
              </div>
              <div>
                <p className="font-editorial text-2xl font-normal text-[#C7A77B]">72 Hours</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#88827B]">
                  Twin-Barrel Reserve
                </p>
              </div>
            </div>
          </div>
        )}

        {activeModal === 'services' && (
          <div className="space-y-6">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.24em] text-[#C7A77B]">
                Atelier Journal
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-normal tracking-wide text-[#EAE2D5]">
                Horological Architecture
              </h2>
            </div>
            <div className="divide-y divide-[#EAE2D5]/10 border-t border-[#EAE2D5]/10">
              {ATELIER_SERVICES.map((service) => (
                <div key={service.id} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-xl font-normal text-[#EAE2D5]">
                      {service.title}
                    </h3>
                    <span className="font-ui text-xs uppercase tracking-[0.14em] text-[#C7A77B]">
                      {service.scope}
                    </span>
                  </div>
                  <p className="font-ui mt-1.5 text-sm leading-relaxed text-[#88827B]">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeModal === 'pages' && (
          <div className="space-y-6">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.24em] text-[#C7A77B]">
                Collection Archive
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-normal tracking-wide text-[#EAE2D5]">
                Numbered Calibers
              </h2>
            </div>
            <div className="divide-y divide-[#EAE2D5]/10 border-t border-[#EAE2D5]/10">
              {WATCH_COLLECTION.map((watch) => (
                <div
                  key={watch.id}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center border border-[#EAE2D5]/10 bg-[#151310] p-2">
                      <img
                        src={watch.image}
                        alt={watch.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="font-ui text-[11px] uppercase tracking-[0.14em] text-[#9A7250]">
                        {watch.reference} · {watch.price}
                      </p>
                      <h3 className="font-editorial mt-0.5 text-2xl font-normal text-[#EAE2D5]">
                        {watch.name}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectWatch(watch);
                    }}
                    className="font-ui inline-flex items-center justify-center gap-1.5 border border-[#C7A77B]/50 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#EAE2D5] transition-colors hover:bg-[#C7A77B] hover:text-[#080807] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeModal === 'contact' && (
          <div className="space-y-6">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.24em] text-[#C7A77B]">
                Private Concierge
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-normal tracking-wide text-[#EAE2D5]">
                Schedule a Private Viewing
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#88827B]">
                Connect with our Geneva or Milan salon for caliber specifications, strap fittings, and numbered edition availability.
              </p>
            </div>

            {contactSubmitted ? (
              <div className="border border-[#EAE2D5]/12 bg-[#151310] p-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center border border-[#C7A77B] text-[#C7A77B]">
                  <Check className="h-5 w-5" />
                </div>
                <p className="font-editorial mt-4 text-2xl font-normal text-[#EAE2D5]">
                  Concierge Request Logged
                </p>
                <p className="mt-1 text-sm text-[#88827B]">
                  Thank you, {contactName}. Our salon director will reply to {contactEmail} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSubmitted(false);
                    setContactName('');
                    setContactEmail('');
                    setContactNotes('');
                  }}
                  className="font-ui mt-5 border border-[#C7A77B] px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#C7A77B] hover:bg-[#C7A77B] hover:text-[#080807] cursor-pointer"
                >
                  New Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full border border-[#EAE2D5]/20 bg-[#151310] px-3.5 py-2.5 text-sm text-[#EAE2D5] placeholder:text-[#88827B] focus:border-[#C7A77B] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full border border-[#EAE2D5]/20 bg-[#151310] px-3.5 py-2.5 text-sm text-[#EAE2D5] placeholder:text-[#88827B] focus:border-[#C7A77B] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={4}
                  value={contactNotes}
                  onChange={(e) => setContactNotes(e.target.value)}
                  placeholder="Preferred timepiece reference or salon city (Geneva / Milan)"
                  className="w-full border border-[#EAE2D5]/20 bg-[#151310] px-3.5 py-2.5 text-sm text-[#EAE2D5] placeholder:text-[#88827B] focus:border-[#C7A77B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-ui w-full border border-[#C7A77B] bg-[#C7A77B] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#080807] transition-colors hover:bg-[#EAE2D5] cursor-pointer"
                >
                  Request Private Appointment
                </button>
              </form>
            )}
          </div>
        )}

        {activeModal === 'search' && (
          <div className="space-y-6">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.24em] text-[#C7A77B]">
                Collection Search
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-normal tracking-wide text-[#EAE2D5]">
                Search Timepieces
              </h2>
            </div>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#88827B]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by caliber, finish, or reference..."
                className="w-full border border-[#EAE2D5]/20 bg-[#151310] py-3 pl-10 pr-4 text-sm text-[#EAE2D5] placeholder:text-[#88827B] focus:border-[#C7A77B] focus:outline-none"
              />
            </div>

            {filteredWatches.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#88827B]">
                No timepieces matched &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <div className="divide-y divide-[#EAE2D5]/10 border-t border-[#EAE2D5]/10">
                {filteredWatches.map((watch) => (
                  <button
                    key={watch.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectWatch(watch);
                    }}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[#151310] cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={watch.image}
                        alt={watch.name}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 bg-[#151310] object-contain p-1"
                      />
                      <div>
                        <p className="font-editorial text-xl font-normal text-[#EAE2D5]">
                          {watch.name}
                        </p>
                        <p className="text-xs text-[#88827B]">
                          {watch.reference} · {watch.price}
                        </p>
                      </div>
                    </div>
                    <span className="font-ui text-xs font-medium uppercase tracking-[0.14em] text-[#C7A77B] whitespace-nowrap shrink-0">
                      Explore
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeModal === 'craftsmanship' && (
          <div className="space-y-5">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.24em] text-[#C7A77B]">
                Movement Monograph
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl font-normal tracking-wide text-[#EAE2D5]">
                Openworked Movement Architecture
              </h2>
            </div>
            <img
              src={studyMovementImg}
              alt="Macro study of brushed rose-gold openworked bridges, exposed interlocking gears, ruby bearings, and balance assembly"
              referrerPolicy="no-referrer"
              className="w-full max-h-72 border border-[#EAE2D5]/12 object-cover"
            />
            <p className="font-ui text-sm sm:text-[15px] leading-relaxed text-[#88827B]">
              Every bridge is satin-brushed across its flat planes and beveled by hand to catch glancing bronze light, revealing the circular-grained brass gear wheels, ruby chatons, and free-sprung balance assembly beneath.
            </p>
          </div>
        )}

        {activeModal === 'showcase' && (
          <div className="space-y-5">
            <div>
              <p className="font-brand text-[11px] uppercase tracking-[0.24em] text-[#C7A77B]">
                Case Profile Study
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl font-normal tracking-wide text-[#EAE2D5]">
                Sculpted Rose-Gold Silhouette
              </h2>
            </div>
            <img
              src={studyCaseImg}
              alt="Rose-gold openworked skeleton chronograph with black woven strap resting on a matte black display cushion"
              referrerPolicy="no-referrer"
              className="w-full max-h-72 border border-[#EAE2D5]/12 object-cover"
            />
            <p className="font-ui text-sm sm:text-[15px] leading-relaxed text-[#88827B]">
              Hollowed integrated lugs reduce visual mass while framing the openworked caliber and domed sapphire crystal with sculptural clarity.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectWatch(WATCH_COLLECTION[2]);
              }}
              className="font-ui border border-[#C7A77B] bg-[#C7A77B] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#080807] transition-colors hover:bg-[#EAE2D5] cursor-pointer"
            >
              Explore Tourbillon Architectural
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
