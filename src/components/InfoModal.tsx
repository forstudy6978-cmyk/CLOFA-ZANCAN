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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto bg-white p-6 sm:p-8 text-[#0A0A0A] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-[#0A0A0A] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {activeModal === 'about' && (
          <div className="space-y-6 pr-2">
            <div>
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                Concept Horology Project
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#0A0A0A]">
                About CLOFA ZANCAN
              </h2>
            </div>
            <p className="font-ui text-[15px] leading-relaxed text-neutral-700">
              CLOFA ZANCAN is a fictional concept watch brand created to explore dark editorial typography paired with rose-gold openworked mechanical watchmaking. Every section presents visual detail studies without commercial pricing or storefront claims.
            </p>
            <div className="grid grid-cols-1 gap-6 border-t border-neutral-200 pt-6 sm:grid-cols-3">
              <div>
                <p className="font-editorial text-xl font-medium">Rose Gold</p>
                <p className="mt-1 text-xs uppercase tracking-[0.1em] text-neutral-600">
                  Case &amp; Openworked Bridges
                </p>
              </div>
              <div>
                <p className="font-editorial text-xl font-medium">Skeleton Dial</p>
                <p className="mt-1 text-xs uppercase tracking-[0.1em] text-neutral-600">
                  Exposed Chronograph Gear Train
                </p>
              </div>
              <div>
                <p className="font-editorial text-xl font-medium">Woven Strap</p>
                <p className="mt-1 text-xs uppercase tracking-[0.1em] text-neutral-600">
                  Black Textured Profile
                </p>
              </div>
            </div>
          </div>
        )}

        {activeModal === 'services' && (
          <div className="space-y-6">
            <div>
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                Portfolio Concept Overview
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#0A0A0A]">
                Design &amp; Visual Architecture
              </h2>
            </div>
            <div className="divide-y divide-neutral-200 border-t border-neutral-200">
              {ATELIER_SERVICES.map((service) => (
                <div key={service.id} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-editorial text-xl font-medium text-[#0A0A0A]">
                      {service.title}
                    </h3>
                    <span className="font-ui text-xs font-medium uppercase tracking-[0.08em] text-neutral-600">
                      {service.scope}
                    </span>
                  </div>
                  <p className="font-ui mt-1.5 text-[15px] leading-relaxed text-neutral-700">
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
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                Visual Archive
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#0A0A0A]">
                Featured Studies
              </h2>
            </div>
            <div className="divide-y divide-neutral-200 border-t border-neutral-200">
              {WATCH_COLLECTION.map((watch) => (
                <div
                  key={watch.id}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center bg-neutral-50 p-2">
                      <img
                        src={watch.image}
                        alt={watch.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="font-ui text-xs uppercase tracking-[0.1em] text-neutral-600">
                        {watch.collection} · {watch.subtitle}
                      </p>
                      <h3 className="font-editorial mt-0.5 text-xl font-medium text-[#0A0A0A]">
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
                    className="font-ui inline-flex items-center justify-center gap-1.5 border border-[#0A0A0A] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Request Details</span>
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
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                Concept Enquiry
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#0A0A0A]">
                Request Concept Details
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                CLOFA ZANCAN is a fictional portfolio design concept. This form previews the enquiry experience locally without submitting to a commercial storefront.
              </p>
            </div>

            {contactSubmitted ? (
              <div className="border border-neutral-200 bg-neutral-50 p-6 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#0A0A0A] text-white">
                  <Check className="h-5 w-5" />
                </div>
                <p className="font-editorial mt-4 text-xl font-medium text-[#0A0A0A]">
                  Concept Enquiry Logged
                </p>
                <p className="mt-1 text-sm text-neutral-700">
                  Thank you, {contactName}. Your demonstration enquiry for {contactEmail} has been recorded locally.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setContactSubmitted(false);
                    setContactName('');
                    setContactEmail('');
                    setContactNotes('');
                  }}
                  className="font-ui mt-5 border border-[#0A0A0A] px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#0A0A0A] hover:text-white cursor-pointer"
                >
                  Send Another Enquiry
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
                    className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm placeholder:text-neutral-500 focus:border-[#0A0A0A] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm placeholder:text-neutral-500 focus:border-[#0A0A0A] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={4}
                  value={contactNotes}
                  onChange={(e) => setContactNotes(e.target.value)}
                  placeholder="Share feedback or ask about the timepiece study"
                  className="w-full border border-neutral-300 px-3.5 py-2.5 text-sm placeholder:text-neutral-500 focus:border-[#0A0A0A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="font-ui w-full bg-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-neutral-800 cursor-pointer"
                >
                  Send Concept Enquiry
                </button>
              </form>
            )}
          </div>
        )}

        {activeModal === 'search' && (
          <div className="space-y-6">
            <div>
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                Visual Studies
              </p>
              <h2 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[#0A0A0A]">
                Search Concept Studies
              </h2>
            </div>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by study, finish, or dial..."
                className="w-full border border-neutral-300 py-3 pl-10 pr-4 text-sm text-[#0A0A0A] placeholder:text-neutral-500 focus:border-[#0A0A0A] focus:outline-none"
              />
            </div>

            {filteredWatches.length === 0 ? (
              <p className="py-8 text-center text-sm text-neutral-600">
                No studies matched &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <div className="divide-y divide-neutral-200 border-t border-neutral-200">
                {filteredWatches.map((watch) => (
                  <button
                    key={watch.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectWatch(watch);
                    }}
                    className="flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-neutral-50 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={watch.image}
                        alt={watch.name}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 bg-neutral-50 object-contain p-1"
                      />
                      <div>
                        <p className="font-editorial text-lg font-medium text-[#0A0A0A]">
                          {watch.name}
                        </p>
                        <p className="text-xs text-neutral-600">
                          {watch.collection} · {watch.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="font-ui text-xs font-semibold uppercase tracking-[0.08em] text-[#0A0A0A] whitespace-nowrap shrink-0">
                      Details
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
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                Movement Study
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#0A0A0A]">
                Openworked Movement Architecture
              </h2>
            </div>
            <img
              src={studyMovementImg}
              alt="Macro study of brushed rose-gold openworked bridges, exposed interlocking gears, ruby bearings, and balance assembly"
              referrerPolicy="no-referrer"
              className="w-full max-h-72 object-cover"
            />
            <p className="font-ui text-[15px] leading-relaxed text-neutral-700">
              A macro study of brushed rose-gold bridges with polished chamfers, dark skeletonized mainplate geometry, interlocking brass and steel gear wheels, jewel bearings, and the exposed balance assembly.
            </p>
          </div>
        )}

        {activeModal === 'showcase' && (
          <div className="space-y-5">
            <div>
              <p className="font-ui text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                Case Presentation Study
              </p>
              <h2 className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#0A0A0A]">
                Rose-Gold Case Profile
              </h2>
            </div>
            <img
              src={studyCaseImg}
              alt="Rose-gold openworked skeleton chronograph with black woven strap resting on a matte black display cushion"
              referrerPolicy="no-referrer"
              className="w-full max-h-72 object-cover"
            />
            <p className="font-ui text-[15px] leading-relaxed text-neutral-700">
              Angled studio presentation of the sculpted rose-gold tone case profile, hollow integrated lugs, fluted crown, dual pushers, and fitted black textured woven strap resting on a matte black display cushion.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectWatch(WATCH_COLLECTION[2]);
              }}
              className="font-ui bg-[#0A0A0A] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-neutral-800 cursor-pointer"
            >
              Inspect Case Study
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
