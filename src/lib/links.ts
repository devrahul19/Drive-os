import { AppLauncher } from '@capacitor/app-launcher';
import type { MapProvider } from '../types';
import { flavor, isNative } from '../platform';

/**
 * Deep links into real apps — iOS and Android aware.
 *
 * Native app: opened through the OS (URL schemes on iOS, package names / intents on Android) and we can
 * ask the OS whether the target is installed. Web/PWA: same links via window.location, no install check.
 * If the app didn't take over, the https `fallback` is used.
 */
const q = encodeURIComponent;

export interface Link {
  url: string;
  fallback?: string;
}

export const mapLinks = {
  directions(provider: MapProvider, destination: string): Link {
    const d = q(destination);
    switch (provider) {
      case 'apple':
        return { url: `maps://?daddr=${d}&dirflg=d`, fallback: `https://maps.apple.com/?daddr=${d}&dirflg=d` };
      case 'waze':
        return { url: `waze://?q=${d}&navigate=yes`, fallback: `https://waze.com/ul?q=${d}&navigate=yes` };
      case 'google':
        return flavor === 'android' && isNative
          ? { url: `google.navigation:q=${d}&mode=d`, fallback: `https://www.google.com/maps/dir/?api=1&destination=${d}&travelmode=driving` }
          : flavor === 'ios'
            ? { url: `comgooglemaps://?daddr=${d}&directionsmode=driving`, fallback: `https://www.google.com/maps/dir/?api=1&destination=${d}&travelmode=driving` }
            : { url: `https://www.google.com/maps/dir/?api=1&destination=${d}&travelmode=driving` };
    }
  },
  search(provider: MapProvider, query: string): Link {
    const s = q(query);
    switch (provider) {
      case 'apple':
        return { url: `maps://?q=${s}`, fallback: `https://maps.apple.com/?q=${s}` };
      case 'waze':
        return { url: `waze://?q=${s}`, fallback: `https://waze.com/ul?q=${s}` };
      case 'google':
        return flavor === 'android' && isNative
          ? { url: `geo:0,0?q=${s}`, fallback: `https://www.google.com/maps/search/?api=1&query=${s}` }
          : flavor === 'ios'
            ? { url: `comgooglemaps://?q=${s}`, fallback: `https://www.google.com/maps/search/?api=1&query=${s}` }
            : { url: `https://www.google.com/maps/search/?api=1&query=${s}` };
    }
  },
  open(provider: MapProvider): Link {
    switch (provider) {
      case 'apple':
        return { url: 'maps://', fallback: 'https://maps.apple.com/' };
      case 'waze':
        return { url: 'waze://', fallback: 'https://waze.com/' };
      case 'google':
        return flavor === 'android' && isNative
          ? { url: 'com.google.android.apps.maps', fallback: 'https://maps.google.com/' }
          : flavor === 'ios'
            ? { url: 'comgooglemaps://', fallback: 'https://maps.google.com/' }
            : { url: 'https://maps.google.com/' };
    }
  },
};

const androidNative = flavor === 'android' && isNative;

export const musicLinks = {
  /** Apple Music on iOS; YouTube Music is the stock music app on most Android phones. */
  primary: (flavor === 'ios'
    ? { url: 'music://', fallback: 'https://music.apple.com/' }
    : { url: androidNative ? 'com.google.android.apps.youtube.music' : 'https://music.youtube.com/', fallback: 'https://music.youtube.com/' }) satisfies Link,
  spotify: { url: androidNative ? 'com.spotify.music' : 'spotify://', fallback: 'https://open.spotify.com/' } satisfies Link,
  appleMusicOnAndroid: { url: androidNative ? 'com.apple.android.music' : 'https://music.apple.com/', fallback: 'https://music.apple.com/' } satisfies Link,
};
export const primaryMusicName = flavor === 'ios' ? 'Music' : 'YT Music';
export const primaryMusicLongName = flavor === 'ios' ? 'Apple Music' : 'YouTube Music';

export const phoneLinks = {
  call: (number: string): Link => ({ url: `tel:${number.replace(/[^\d+*#]/g, '')}` }),
  contacts: { url: 'contacts://' } satisfies Link,
};

/** Is the app behind this link installed? `null` = can't tell (web). Needs the schemes declared in Info.plist / manifest <queries>. */
export async function isInstalled(link: Link): Promise<boolean | null> {
  if (!isNative) return null;
  try {
    return (await AppLauncher.canOpenUrl({ url: link.url })).value;
  } catch {
    return null;
  }
}

/** Hand off to another app. Falls back to the https URL (or `onNoHandler`) if nothing opened. */
export async function openLink(link: Link, onNoHandler?: () => void): Promise<void> {
  if (isNative) {
    try {
      const r = await AppLauncher.openUrl({ url: link.url });
      if (r.completed) return;
    } catch {
      /* fall through to fallback */
    }
    if (link.fallback) {
      try {
        await AppLauncher.openUrl({ url: link.fallback });
        return;
      } catch {
        /* fall through */
      }
    }
    onNoHandler?.();
    return;
  }

  window.location.href = link.url;
  if (!link.fallback && !onNoHandler) return;
  window.setTimeout(() => {
    if (document.visibilityState !== 'visible') return;
    if (link.fallback) window.location.href = link.fallback;
    else onNoHandler?.();
  }, 1600);
}
