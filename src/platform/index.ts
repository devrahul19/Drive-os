import { Capacitor } from '@capacitor/core';

/**
 * One place that answers "where am I running?".
 *  - `isNative`: inside the Capacitor iOS/Android app shell (real plugins available).
 *  - `flavor`:   which OS's apps/URL schemes to target. The web/PWA build guesses from the user agent.
 */
export type Flavor = 'ios' | 'android';

export const isNative = Capacitor.isNativePlatform();

function detectFlavor(): Flavor {
  const p = Capacitor.getPlatform();
  if (p === 'android') return 'android';
  if (p === 'ios') return 'ios';
  return /android/i.test(navigator.userAgent) ? 'android' : 'ios';
}

export const flavor: Flavor = detectFlavor();
export const assistantName = flavor === 'ios' ? 'Siri' : 'Assistant';
