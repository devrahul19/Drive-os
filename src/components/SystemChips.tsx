import { Battery, BatteryCharging, BatteryLow, BatteryMedium, Gauge, Navigation2, WifiOff } from 'lucide-react';
import { useBattery } from '../platform/device';
import { useOnline } from '../hooks/useEnvironment';
import { useSettings } from '../hooks/useSettings';
import { compass, toKmh, toMph, useSpeed } from '../hooks/useSpeed';

/** OS-style status strip: live speed + heading, battery, connectivity. */
export function SystemChips() {
  const battery = useBattery();
  const online = useOnline();
  const { settings } = useSettings();
  const motion = useSpeed(settings.showSpeed);

  const imperial = settings.units === 'imperial';
  const speed = motion?.speed != null ? (imperial ? toMph(motion.speed) : toKmh(motion.speed)) : null;
  const pct = battery ? Math.round(battery.level * 100) : null;
  const BatteryIcon = battery?.charging ? BatteryCharging : pct !== null && pct <= 20 ? BatteryLow : pct !== null && pct <= 60 ? BatteryMedium : Battery;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Status">
      {settings.showSpeed && motion && (
        <Chip>
          <Gauge className="h-4 w-4 text-accent" />
          <span className="tabular-nums">{speed ?? 0}</span>
          <span className="text-label-2">{imperial ? 'mph' : 'km/h'}</span>
          {motion.heading !== null && speed !== null && speed > 3 && (
            <>
              <Navigation2 className="h-3.5 w-3.5 text-label-2" style={{ transform: `rotate(${motion.heading}deg)`, transition: 'transform .6s cubic-bezier(.2,.8,.2,1)' }} />
              <span className="text-label-2">{compass(motion.heading)}</span>
            </>
          )}
        </Chip>
      )}
      {battery && (
        <Chip>
          <BatteryIcon className={`h-4 w-4 ${battery.charging ? 'text-[#30d158]' : pct !== null && pct <= 20 ? 'text-[#ff453a]' : 'text-label-2'}`} />
          <span className="tabular-nums">{pct}%</span>
        </Chip>
      )}
      {!online && (
        <Chip>
          <WifiOff className="h-4 w-4 text-[#ff9f0a]" />
          <span>Offline</span>
        </Chip>
      )}
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="glass flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold">{children}</span>
  );
}
