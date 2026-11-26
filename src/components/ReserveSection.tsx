import React, { useEffect, useRef, useState } from 'react';
import { WatchModel } from '../data/watches';

interface ReserveSectionProps {
  watch: WatchModel;
  onReserveComplete: (watch: WatchModel) => void;
  onOpenInquiry: () => void;
}

const HOLD_DURATION_MS = 1300;
const CIRCLE_RADIUS = 46;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

export const ReserveSection: React.FC<ReserveSectionProps> = ({
  watch,
  onReserveComplete,
  onOpenInquiry,
}) => {
  const [holdProgress, setHoldProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const [reserved, setReserved] = useState(false);

  const rafRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);

  const stopHold = (completed = false) => {
    cancelAnimationFrame(rafRef.current);
    setHolding(false);
    if (!completed) {
      setHoldProgress(0);
    }
  };

  const startHold = () => {
    if (reserved) {
      onReserveComplete(watch);
      return;
    }
    setHolding(true);
    startTimeRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);

      if (pct >= 1) {
        stopHold(true);
        setReserved(true);
        onReserveComplete(watch);
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const strokeDashoffset = CIRCLE_CIRCUMFERENCE * (1 - holdProgress);

  return (
    <section
      id="reserve"
      aria-labelledby="reserve-heading"
      className="w-full border-t border-white/10 bg-[#0A0A0A] text-[#F4F1EA]"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-10 md:py-28 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12 lg:gap-16">
          {/* Left Editorial Invitation + Interactive Hold-to-Enquire Control */}
          <div className="md:col-span-6">
            <p className="font-ui text-xs font-medium uppercase tracking-[0.18em] text-[#E4B889]">
              Enquiry
            </p>
            <h2
              id="reserve-heading"
              className="font-editorial mt-3 text-[2.15rem] sm:text-5xl font-normal leading-[1.06] text-[#F4F1EA]"
            >
              Hold to request{' '}
              <em className="italic text-[#E4B889]">details.</em>
            </h2>
            <p className="font-ui mt-3.5 sm:mt-4 max-w-md text-[15px] sm:text-base leading-relaxed text-neutral-200">
              Press and hold the seal to add the rose-gold skeleton chronograph to your enquiry list, or open the enquiry form directly.
            </p>
            <p className="font-ui mt-2.5 text-xs tracking-[0.06em] text-neutral-300">
              Portfolio Concept · Default Black Textured Woven Strap
            </p>

            <div className="mt-8 sm:mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
              <button
                type="button"
                onPointerDown={startHold}
                onPointerUp={() => stopHold(false)}
                onPointerLeave={() => stopHold(false)}
                onPointerCancel={() => stopHold(false)}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
                    e.preventDefault();
                    startHold();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.code === 'Space' || e.code === 'Enter') {
                    e.preventDefault();
                    stopHold(false);
                  }
                }}
                style={{ WebkitTouchCallout: 'none' }}
                aria-label="Hold to add featured timepiece to enquiry list"
                className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border border-white/25 bg-transparent text-center transition-transform duration-150 active:scale-95 cursor-pointer touch-none select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E4B889]"
              >
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                >
                  <circle
                    cx="50"
                    cy="50"
                    r={CIRCLE_RADIUS}
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={CIRCLE_RADIUS}
                    fill="none"
                    stroke="#E4B889"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={CIRCLE_CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <span className="font-ui px-3 text-xs font-semibold uppercase tracking-[0.12em] leading-tight text-[#F4F1EA]">
                  {reserved ? 'Ready' : holding ? 'Holding' : 'Hold to Enquire'}
                </span>
              </button>

              <div className="flex flex-col items-start gap-3">
                <button
                  type="button"
                  onClick={() => onReserveComplete(watch)}
                  className="font-ui text-sm font-medium uppercase tracking-[0.1em] text-[#F4F1EA] underline underline-offset-4 hover:text-[#E4B889] transition-colors cursor-pointer"
                >
                  Open enquiry drawer directly
                </button>
                <button
                  type="button"
                  onClick={onOpenInquiry}
                  className="font-ui text-sm font-medium uppercase tracking-[0.1em] text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  Send Concept Enquiry →
                </button>
              </div>
            </div>
          </div>

          {/* Right Large Watch Presentation (non-interactive showcase to avoid accidental drawer opening) */}
          <div className="md:col-span-6 flex flex-col items-center justify-center">
            <div className="w-48 sm:w-64 md:w-80">
              <img
                src={watch.image}
                alt="CLOFA ZANCAN rose-gold skeleton chronograph with black woven strap"
                referrerPolicy="no-referrer"
                className="block w-full h-auto"
              />
            </div>
            <p className="font-ui mt-4 text-center text-xs tracking-[0.08em] text-neutral-300">
              Default configuration · Black Textured Woven Strap
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
