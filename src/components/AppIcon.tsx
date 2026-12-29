import type { MouseEvent } from 'react';
import type { LucideIcon } from 'lucide-react';
import { haptic } from '../platform/haptics';

export interface AppIconSpec {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Gradient top-left / bottom-right. */
  from: string;
  to: string;
}

/** Glossy glass app tile: colour plate + top sheen + coloured glow + white glyph. */
export function AppIcon({
  spec,
  index,
  installed,
  onClick,
}: {
  spec: AppIconSpec;
  index: number;
  /** false = the target app isn't on this device (dimmed; tapping opens its web page instead). */
  installed?: boolean | null;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
}) {
  const Icon = spec.icon;
  return (
    <div className="rise min-w-0" style={{ ['--i' as string]: index }}>
      <button
        type="button"
        onClick={(e) => {
          haptic.tap();
          onClick(e);
        }}
        aria-label={spec.label}
        className={`press flex w-full flex-col items-center gap-2 outline-none ${installed === false ? 'opacity-60' : ''}`}
      >
        <span
          className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-tile border border-white/25"
          style={{
            background: `linear-gradient(155deg, ${spec.from}, ${spec.to})`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -10px 18px -10px rgba(0,0,0,0.35), 0 16px 28px -12px ${spec.to}, 0 3px 8px rgba(0,0,0,0.4)`,
          }}
        >
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-white/35 to-white/0" />
          <Icon className="relative h-[52%] w-[52%] text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.28)]" strokeWidth={1.9} />
        </span>
        <span className="h-4 w-full truncate text-center text-[12px] font-medium leading-4 tracking-tight text-white/90">{spec.label}</span>
      </button>
    </div>
  );
}
