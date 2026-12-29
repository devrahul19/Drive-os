import { useEffect, useState } from 'react';

export interface Battery {
  level: number; // 0..1
  charging: boolean;
}

interface BatteryManager {
  level: number;
  charging: boolean;
  addEventListener: (e: string, f: () => void) => void;
  removeEventListener: (e: string, f: () => void) => void;
}

/** Battery chip data. The Battery API exists in Android Chrome but not iOS Safari, where the chip simply stays hidden. */
export function useBattery(): Battery | null {
  const [battery, setBattery] = useState<Battery | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
    if (!nav.getBattery) return;
    let alive = true;
    let detach = () => {};
    nav
      .getBattery()
      .then((b) => {
        const read = () => alive && setBattery({ level: b.level, charging: b.charging });
        read();
        b.addEventListener('levelchange', read);
        b.addEventListener('chargingchange', read);
        detach = () => {
          b.removeEventListener('levelchange', read);
          b.removeEventListener('chargingchange', read);
        };
      })
      .catch(() => {});
    return () => {
      alive = false;
      detach();
    };
  }, []);

  return battery;
}
