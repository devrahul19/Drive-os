import type { MouseEvent } from 'react';
import { Briefcase, Home, Search } from 'lucide-react';
import { haptic } from '../platform/haptics';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { mapLinks, openLink } from '../lib/links';

interface Props {
  onSearch: (e: MouseEvent<HTMLElement>) => void;
  onOpenSettings: () => void;
}

export function NavigationCard({ onSearch, onOpenSettings }: Props) {
  const { settings, addRecent } = useSettings();
  const { toast } = useToast();

  const go = (kind: 'home' | 'work') => {
    const dest = settings[kind].trim();
    if (!dest) {
      toast(`Add your ${kind} address in Settings first.`);
      onOpenSettings();
      return;
    }
    haptic.tap();
    addRecent(dest);
    void openLink(mapLinks.directions(settings.navProvider, dest));
  };

  return (
    <section
      aria-label="Navigation"
      className="card relative flex h-full flex-col justify-between gap-3 overflow-hidden p-4 portrait:gap-2.5 portrait:p-3.5"
    >
      {/* Decorative road-grid backdrop (not a real map). */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#fff" strokeWidth="3">
          <path d="M-10 90 L70 60 L120 80 L210 30" />
          <path d="M40 130 L60 20 L90 -10" />
          <path d="M130 130 L150 60 L210 70" />
        </g>
      </svg>

      <button
        type="button"
        onClick={onSearch}
        className="press glass-3 relative flex min-h-[60px] w-full items-center gap-3 rounded-2xl px-4 text-left portrait:min-h-[54px]"
      >
        <Search className="h-6 w-6 text-label-2" />
        <span className="text-[19px] font-semibold">Where to?</span>
      </button>

      <div className="relative grid grid-cols-2 gap-3 landscape:grid-cols-1">
        <QuickPlace icon={Home} label="Home" sub={settings.home || 'Set address'} color="bg-[#0a84ff]" onClick={() => go('home')} />
        <QuickPlace icon={Briefcase} label="Work" sub={settings.work || 'Set address'} color="bg-[#ff9f0a]" onClick={() => go('work')} />
      </div>
    </section>
  );
}

function QuickPlace({
  icon: Icon,
  label,
  sub,
  color,
  onClick,
}: {
  icon: typeof Home;
  label: string;
  sub: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="press flex min-h-[60px] min-w-0 items-center gap-3 glass-2 rounded-2xl p-2.5 text-left">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${color}`}>
        <Icon className="h-5 w-5 text-white" />
      </span>
      <span className="min-w-0">
        <span className="block text-[16px] font-semibold leading-tight">{label}</span>
        <span className="block truncate text-[12px] leading-tight text-label-2">{sub}</span>
      </span>
    </button>
  );
}
