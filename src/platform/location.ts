import { Geolocation, type Position } from '@capacitor/geolocation';
import { isNative } from './index';

export class LocationDenied extends Error {
  constructor() {
    super('Location permission denied');
  }
}

async function ensurePermission(): Promise<void> {
  if (!isNative) return; // browsers prompt on first use
  const status = await Geolocation.checkPermissions().catch(() => null);
  if (status?.location === 'granted' || status?.coarseLocation === 'granted') return;
  const asked = await Geolocation.requestPermissions().catch(() => null);
  if (asked?.location !== 'granted' && asked?.coarseLocation !== 'granted') throw new LocationDenied();
}

function normalize(err: unknown): Error {
  const e = err as { code?: number | string; message?: string };
  if (e?.code === 1 || /denied|permission/i.test(e?.message ?? '')) return new LocationDenied();
  return err instanceof Error ? err : new Error(String(err));
}

export async function getPosition(): Promise<Position> {
  try {
    await ensurePermission();
    return await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 12000, maximumAge: 10 * 60 * 1000 });
  } catch (err) {
    throw normalize(err);
  }
}

/** Continuous high-accuracy updates (speed/heading). Returns a stop function. */
export function watchPosition(onUpdate: (p: Position) => void, onError?: (e: Error) => void): () => void {
  let id: string | undefined;
  let stopped = false;
  void (async () => {
    try {
      await ensurePermission();
      const watchId = await Geolocation.watchPosition({ enableHighAccuracy: true, timeout: 20000, maximumAge: 2000 }, (pos, err) => {
        if (err) onError?.(normalize(err));
        else if (pos) onUpdate(pos);
      });
      if (stopped) void Geolocation.clearWatch({ id: watchId });
      else id = watchId;
    } catch (err) {
      onError?.(normalize(err));
    }
  })();
  return () => {
    stopped = true;
    if (id) void Geolocation.clearWatch({ id });
  };
}
