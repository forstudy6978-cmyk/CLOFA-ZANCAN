import React, { useState } from 'react';
import { Bookmark, Search, Menu, X } from 'lucide-react';
import { ActiveModalType } from './InfoModal';

interface NavbarProps {
  onOpenModal: (modal: ActiveModalType) => void;
  onOpenBag: () => void;
  cartCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenModal,
  onOpenBag,
  cartCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    onOpenModal(null);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleModalNav = (modal: ActiveModalType) => {
    setMobileMenuOpen(false);
    onOpenModal(modal);
  };

  return (
    <header className="relative z-40 w-full border-b border-white/[0.08] bg-[#0A0A0A]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 lg:h-20 w-full max-w-[1360px] items-center justify-between gap-8 px-6 sm:px-10 lg:px-14">
        {/* Zone 1: Single-line serif wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection('top');
          }}
          className="font-editorial text-base lg:text-[18px] font-medium uppercase tracking-[0.06em] text-[#F4F1EA] transition-colors duration-200 hover:text-[#D4A373] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4A373]"
        >
          CLOFA ZANCAN
        </a>

        {/* Zone 2: Concise single-line desktop navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9 text-[13px] font-medium text-neutral-300"
        >
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="font-ui py-1 border-b border-transparent hover:border-[#D4A373]/70 hover:text-[#F4F1EA] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('details')}
            className="font-ui py-1 border-b border-transparent hover:border-[#D4A373]/70 hover:text-[#F4F1EA] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => handleModalNav('services')}
            className="font-ui py-1 border-b border-transparent hover:border-[#D4A373]/70 hover:text-[#F4F1EA] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleModalNav('pages')}
            className="font-ui py-1 border-b border-transparent hover:border-[#D4A373]/70 hover:text-[#F4F1EA] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
          >
            Studies
          </button>
          <button
            type="button"
            onClick={() => handleModalNav('contact')}
            className="font-ui py-1 border-b border-transparent hover:border-[#D4A373]/70 hover:text-[#F4F1EA] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
          >
            Enquire
          </button>
        </nav>

        {/* Zone 3: Enquiry Drawer & Search + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label="Open timepiece enquiry drawer"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#F4F1EA] transition-colors duration-200 hover:bg-white/[0.06] hover:text-[#D4A373] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
          >
            <Bookmark className="h-[17px] w-[17px]" strokeWidth={1.5} />
            {cartCount > 0 && (
              <span className="font-ui absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D4A373] px-1 text-[10px] font-bold tabular-nums text-[#0A0A0A]">
                {cartCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleModalNav('search')}
            aria-label="Search visual studies"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#F4F1EA] transition-colors duration-200 hover:bg-white/[0.06] hover:text-[#D4A373] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D4A373]"
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex md:hidden h-10 w-10 items-center justify-center text-[#F4F1EA] transition-colors duration-200 hover:text-[#D4A373] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-white/10 bg-[#0A0A0A] px-6 py-4 text-[#F4F1EA]"
        >
          <div className="flex flex-col gap-3 text-sm font-medium">
            <button
              type="button"
              onClick={() => scrollToSection('top')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('watch-assembly')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Anatomy
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('journey-inside-time')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Inside Time
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('details')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('new-collection')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Studies
            </button>
            <button
              type="button"
              onClick={() => handleModalNav('services')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => handleModalNav('pages')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Archive
            </button>
            <button
              type="button"
              onClick={() => handleModalNav('contact')}
              className="py-1.5 text-left text-neutral-200 hover:text-[#E4B889] cursor-pointer"
            >
              Enquire
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};

