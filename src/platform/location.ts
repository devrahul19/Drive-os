export class LocationDenied extends Error {
  constructor() {
    super('Location permission denied');
  }
}

function normalize(err: unknown): Error {
  const e = err as { code?: number; message?: string };
  if (e?.code === 1) return new LocationDenied();
  return err instanceof Error ? err : new Error(e?.message ?? 'Location unavailable');
}

export function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject(new Error('Geolocation unsupported'));
    navigator.geolocation.getCurrentPosition(resolve, (e) => reject(normalize(e)), {
      enableHighAccuracy: false,
      timeout: 12000,
      maximumAge: 10 * 60 * 1000,
    });
  });
}

/** Continuous high-accuracy updates (speed/heading). Returns a stop function. */
export function watchPosition(onUpdate: (p: GeolocationPosition) => void, onError?: (e: Error) => void): () => void {
  if (!('geolocation' in navigator)) {
    onError?.(new Error('Geolocation unsupported'));
    return () => {};
  }
  const id = navigator.geolocation.watchPosition(onUpdate, (e) => onError?.(normalize(e)), {
    enableHighAccuracy: true,
    timeout: 20000,
    maximumAge: 2000,
  });
  return () => navigator.geolocation.clearWatch(id);
}
