import { Device } from '@capacitor/device';
import { useEffect, useState } from 'react';
import { isNative } from './index';

export interface Battery {
  level: number; // 0..1
  charging: boolean;
}

/** Battery level for the status chips. Native plugin, or the Battery API where browsers still have it. */
export function useBattery(): Battery | null {
  const [battery, setBattery] = useState<Battery | null>(null);

  useEffect(() => {
    let alive = true;
    let cleanup = () => {};

    const poll = async () => {
      try {
        if (isNative) {
          const b = await Device.getBatteryInfo();
          if (alive && b.batteryLevel != null) setBattery({ level: b.batteryLevel, charging: !!b.isCharging });
        } else if ('getBattery' in navigator) {
          const b = await (navigator as Navigator & { getBattery: () => Promise<{ level: number; charging: boolean; addEventListener: (e: string, f: () => void) => void; removeEventListener: (e: string, f: () => void) => void }> }).getBattery();
          const read = () => alive && setBattery({ level: b.level, charging: b.charging });
          read();
          b.addEventListener('levelchange', read);
          b.addEventListener('chargingchange', read);
          cleanup = () => {
            b.removeEventListener('levelchange', read);
            b.removeEventListener('chargingchange', read);
          };
        }
      } catch {
        /* unavailable — chip simply stays hidden */
      }
    };

    void poll();
    const t = isNative ? window.setInterval(poll, 60_000) : 0;
    return () => {
      alive = false;
      window.clearInterval(t);
      cleanup();
    };
  }, []);

  return battery;
}
