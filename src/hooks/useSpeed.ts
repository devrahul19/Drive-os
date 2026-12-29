import { useEffect, useState } from 'react';
import { watchPosition } from '../platform/location';

export interface Motion {
  /** metres per second, or null when the OS has no fix / the device is stationary without data */
  speed: number | null;
  /** degrees clockwise from true north, or null when unknown */
  heading: number | null;
}

/** Live GPS speed + heading. Only runs while `enabled` (continuous GPS costs battery). */
export function useSpeed(enabled: boolean): Motion | null {
  const [motion, setMotion] = useState<Motion | null>(null);

  useEffect(() => {
    if (!enabled) {
      setMotion(null);
      return;
    }
    const stop = watchPosition(
      (p) => setMotion({ speed: p.coords.speed != null && p.coords.speed >= 0 ? p.coords.speed : null, heading: p.coords.heading != null && p.coords.heading >= 0 ? p.coords.heading : null }),
      () => setMotion(null),
    );
    return stop;
  }, [enabled]);

  return motion;
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass = (deg: number) => POINTS[Math.round(deg / 45) % 8];
export const toKmh = (ms: number) => Math.round(ms * 3.6);
export const toMph = (ms: number) => Math.round(ms * 2.23694);
