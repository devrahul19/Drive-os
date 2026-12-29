import { useEffect, useState } from 'react';

const SHOW_MS = 2600;
const FADE_MS = 550;

/** Cold-start splash: ring draws, arrow lights up, wordmark spreads, progress bar fills, fade to dashboard. Tap to skip. */
export function BootScreen({ onDone, onLeaving }: { onDone: () => void; onLeaving?: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t1 = window.setTimeout(() => {
      setLeaving(true);
      onLeaving?.();
    }, reduced ? 400 : SHOW_MS);
    const t2 = window.setTimeout(onDone, (reduced ? 400 : SHOW_MS) + FADE_MS);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone, onLeaving]);

  const skip = () => {
    if (leaving) return;
    setLeaving(true);
    onLeaving?.();
    window.setTimeout(onDone, FADE_MS);
  };

  return (
    <div
      onClick={skip}
      aria-hidden
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
      style={{ opacity: leaving ? 0 : 1, transition: `opacity ${FADE_MS}ms ease-out`, pointerEvents: leaving ? 'none' : 'auto' }}
    >
      <div className="boot-glow absolute h-[320px] w-[320px] rounded-full" />
      <svg viewBox="0 0 200 200" className="relative h-[clamp(120px,30vmin,200px)] w-[clamp(120px,30vmin,200px)]">
        <defs>
          <linearGradient id="bootArrow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4cc2ff" />
            <stop offset="1" stopColor="#0a64ff" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="78" fill="none" stroke="#2c2c31" strokeWidth="8" />
        <circle
          className="boot-ring"
          cx="100"
          cy="100"
          r="78"
          fill="none"
          stroke="url(#bootArrow)"
          strokeWidth="8"
          strokeLinecap="round"
          transform="rotate(-90 100 100)"
        />
        <path
          className="boot-arrow"
          d="M100 42 L145 148 L100 126 L55 148 Z"
          fill="url(#bootArrow)"
          stroke="url(#bootArrow)"
          strokeWidth="8"
          strokeLinejoin="round"
        />
      </svg>
      <div className="boot-word mt-8 text-[22px] font-semibold text-white">DRIVE OS</div>
      <div className="mt-6 h-[3px] w-[min(46vw,180px)] overflow-hidden rounded-full bg-white/10">
        <div className="boot-bar h-full rounded-full bg-gradient-to-r from-[#4cc2ff] to-[#0a64ff]" />
      </div>
    </div>
  );
}
