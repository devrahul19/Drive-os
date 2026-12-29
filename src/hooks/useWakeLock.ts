import { useEffect } from 'react';
import { KeepAwake } from '@capacitor-community/keep-awake';
import { isNative } from '../platform';

/** Keep the screen on while the dashboard is open: native plugin in the app, Screen Wake Lock API in browsers. */
export const wakeLockSupported = isNative || (typeof navigator !== 'undefined' && 'wakeLock' in navigator);

export function useWakeLock(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || !wakeLockSupported) return;

    if (isNative) {
      void KeepAwake.keepAwake().catch(() => {});
      return () => void KeepAwake.allowSleep().catch(() => {});
    }

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        const s = await navigator.wakeLock.request('screen');
        if (cancelled) void s.release();
        else sentinel = s;
      } catch {
        /* denied (e.g. low power mode) — non-fatal */
      }
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') void acquire();
    };
    void acquire();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void sentinel?.release();
    };
  }, [enabled]);
}
