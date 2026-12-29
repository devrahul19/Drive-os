import { useClock } from '../hooks/useClock';
import { useSettings } from '../hooks/useSettings';
import { formatDate, formatTime } from '../lib/format';

export function Clock() {
  const now = useClock();
  const { settings } = useSettings();
  const { time, period } = formatTime(now, settings.clock24h);

  return (
    <div className="min-w-0">
      <div className="flex items-baseline gap-2 whitespace-nowrap">
        <span
          key={time}
          className="tick text-[clamp(52px,15vw,84px)] font-semibold leading-[0.95] tracking-tight tabular-nums drop-shadow-[0_4px_24px_rgba(80,120,255,0.35)] landscape:text-[clamp(52px,16vh,84px)]"
        >
          {time}
        </span>
        {period && <span className="text-2xl font-semibold text-label-2 landscape:text-xl">{period}</span>}
      </div>
      <div className="mt-1.5 text-[17px] font-medium text-label-2">{formatDate(now)}</div>
    </div>
  );
}
