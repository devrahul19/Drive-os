import { Play, SkipBack, SkipForward } from 'lucide-react';
import { haptic } from '../platform/haptics';
import { useToast } from '../hooks/useToast';

export const PLAYBACK_NOTE =
  'iOS doesn’t let web apps control other apps’ playback. Use Control Center, your car’s controls, or Siri.';

/**
 * Transport buttons. They are intentionally inert (dimmed) — a PWA has no
 * access to Apple Music / Spotify playback — and explain why when tapped.
 */
export function MusicControls({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const { toast } = useToast();
  const big = size === 'lg';
  const btn = `press grid place-items-center rounded-full text-white/55 ${big ? 'h-[72px] w-[72px]' : 'h-14 w-14 portrait:h-11 portrait:w-11'}`;
  const icon = big ? 'h-9 w-9' : 'h-7 w-7 portrait:h-6 portrait:w-6';
  return (
    <div className={`flex items-center justify-center ${big ? 'gap-3' : 'gap-3 portrait:gap-0.5'}`}>
      <button type="button" aria-label="Previous track (unavailable)" aria-disabled onClick={() => { haptic.tap(); toast(PLAYBACK_NOTE); }} className={btn}>
        <SkipBack className={icon} fill="currentColor" strokeWidth={0} />
      </button>
      <button type="button" aria-label="Play or pause (unavailable)" aria-disabled onClick={() => { haptic.tap(); toast(PLAYBACK_NOTE); }} className={`${btn} glass-3`}>
        <Play className={icon} fill="currentColor" strokeWidth={0} />
      </button>
      <button type="button" aria-label="Next track (unavailable)" aria-disabled onClick={() => { haptic.tap(); toast(PLAYBACK_NOTE); }} className={btn}>
        <SkipForward className={icon} fill="currentColor" strokeWidth={0} />
      </button>
    </div>
  );
}

export function Artwork({ className = '' }: { className?: string }) {
  return (
    <div
      className={`grid aspect-square place-items-center rounded-[18%] border border-white/15 bg-gradient-to-br from-white/25 to-white/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_14px_30px_-12px_rgba(0,0,0,0.6)] ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 text-white/25" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    </div>
  );
}
