import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { haptic } from '../platform/haptics';

/** Layout for every secondary screen (the glass frame + open/close animation live in App). */
export function Panel({ title, onBack, children, right }: { title: string; onBack: () => void; children: ReactNode; right?: ReactNode }) {
  return (
    <div className="safe-pad flex h-full flex-col" role="dialog" aria-label={title}>
      <header className="flex shrink-0 items-center gap-3 pb-3">
        <button
          type="button"
          onClick={() => {
            haptic.tap();
            onBack();
          }}
          aria-label="Back to home"
          className="press glass flex h-12 items-center gap-1 rounded-full pl-2.5 pr-5 text-[17px] font-semibold"
        >
          <ChevronLeft className="h-6 w-6" strokeWidth={2.4} />
          Home
        </button>
        <h1 className="min-w-0 flex-1 truncate text-center text-[19px] font-semibold">{title}</h1>
        <div className="flex min-w-[104px] justify-end">{right}</div>
      </header>
      <div className="no-scrollbar -mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-2">{children}</div>
    </div>
  );
}

export function LargeButton({
  children,
  onClick,
  tone = 'neutral',
  disabled,
  className = '',
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: 'neutral' | 'accent' | 'green' | 'red';
  disabled?: boolean;
  className?: string;
}) {
  const tones = {
    neutral: 'glass-3 text-white',
    accent: 'bg-accent text-white shadow-[0_10px_24px_-10px_#0a84ff]',
    green: 'bg-[#30d158] text-black shadow-[0_10px_24px_-10px_#30d158]',
    red: 'bg-[#fa2d48] text-white shadow-[0_10px_24px_-10px_#fa2d48]',
  } as const;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        haptic.tap();
        onClick();
      }}
      className={`press flex min-h-[60px] items-center justify-center gap-3 rounded-2xl px-5 text-[18px] font-semibold disabled:opacity-35 ${tones[tone]} ${className}`}
    >
      {children}
    </button>
  );
}
