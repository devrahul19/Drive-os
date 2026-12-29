import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  LocateOff,
  MapPin,
  Moon,
  Sun,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import { useWeather } from '../hooks/useWeather';
import { useOnline } from '../hooks/useEnvironment';
import type { Sky } from '../lib/weather';

function iconFor(sky: Sky, isDay: boolean): { Icon: LucideIcon; tint: string } {
  switch (sky) {
    case 'clear':
      return isDay ? { Icon: Sun, tint: 'text-amber-300' } : { Icon: Moon, tint: 'text-indigo-200' };
    case 'partly':
      return isDay ? { Icon: CloudSun, tint: 'text-amber-300' } : { Icon: CloudMoon, tint: 'text-indigo-200' };
    case 'cloudy':
      return { Icon: Cloud, tint: 'text-slate-300' };
    case 'fog':
      return { Icon: CloudFog, tint: 'text-slate-300' };
    case 'drizzle':
      return { Icon: CloudDrizzle, tint: 'text-sky-300' };
    case 'rain':
      return { Icon: CloudRain, tint: 'text-sky-400' };
    case 'snow':
      return { Icon: CloudSnow, tint: 'text-cyan-100' };
    case 'storm':
      return { Icon: CloudLightning, tint: 'text-yellow-300' };
  }
}

export function WeatherCard({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { data, status, refresh } = useWeather();
  const online = useOnline();

  if (!data) {
    const denied = status === 'denied';
    return (
      <button
        type="button"
        onClick={denied || status === 'error' ? onOpenSettings : refresh}
        className="card press flex w-full items-center gap-4 p-4 text-left portrait:gap-3 portrait:p-3.5"
      >
        {denied ? <LocateOff className="h-9 w-9 text-label-2" /> : <Cloud className="h-9 w-9 animate-pulse text-label-2" />}
        <span className="min-w-0">
          <span className="block text-[17px] font-semibold">{denied ? 'Location is off' : status === 'error' ? 'Weather unavailable' : 'Loading weather…'}</span>
          <span className="block truncate text-[13px] text-label-2">
            {denied ? 'Tap to choose a city instead' : status === 'error' ? 'Tap to pick a city' : 'Getting your location'}
          </span>
        </span>
      </button>
    );
  }

  const { Icon, tint } = iconFor(data.sky, data.isDay);
  const stale = status !== 'ready' || !online;

  return (
    <button type="button" onClick={refresh} aria-label="Refresh weather" className="card press flex w-full items-center gap-4 p-4 text-left portrait:gap-3 portrait:p-3.5">
      <Icon className={`float h-14 w-14 shrink-0 portrait:h-12 portrait:w-12 drop-shadow-[0_0_14px_currentColor] ${tint}`} strokeWidth={1.6} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[44px] font-semibold leading-none tabular-nums portrait:text-[38px]">{data.temp}°</span>
          <span className="text-[17px] font-medium text-white/90">{data.label}</span>
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-label-2">
          <span className="flex min-w-0 max-w-full items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{data.place}</span>
          </span>
          <span className="whitespace-nowrap tabular-nums">
            H {data.high}° L {data.low}°
          </span>
        </span>
      </span>
      {stale && <WifiOff className="h-4 w-4 shrink-0 self-start text-label-3" aria-label="Showing last known weather" />}
    </button>
  );
}
