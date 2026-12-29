import type { MapProvider } from '../types';
import { flavor } from '../platform';

/**
 * Deep links into real apps — iOS and Android aware.
 *
 * A web app can't embed other apps; it hands off through URL schemes (and https universal links). If the app
 * didn't take over (not installed, or the OS declined), the https `fallback` is opened instead.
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
        return flavor === 'ios'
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
        return flavor === 'ios'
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
        return flavor === 'ios' ? { url: 'comgooglemaps://', fallback: 'https://maps.google.com/' } : { url: 'https://maps.google.com/' };
    }
  },
};

export const musicLinks = {
  /** Apple Music on iOS; YouTube Music is the stock music app on most Android phones. */
  primary: (flavor === 'ios'
    ? { url: 'music://', fallback: 'https://music.apple.com/' }
    : { url: 'https://music.youtube.com/', fallback: 'https://music.youtube.com/' }) satisfies Link,
  spotify: { url: 'spotify://', fallback: 'https://open.spotify.com/' } satisfies Link,
};
export const primaryMusicName = flavor === 'ios' ? 'Music' : 'YT Music';
export const primaryMusicLongName = flavor === 'ios' ? 'Apple Music' : 'YouTube Music';

export const phoneLinks = {
  call: (number: string): Link => ({ url: `tel:${number.replace(/[^\d+*#]/g, '')}` }),
  contacts: { url: 'contacts://' } satisfies Link,
};

/** Hand off to another app. Falls back to the https URL (or `onNoHandler`) if nothing opened. */
export function openLink(link: Link, onNoHandler?: () => void): void {
  window.location.href = link.url;
  if (!link.fallback && !onNoHandler) return;
  window.setTimeout(() => {
    if (document.visibilityState !== 'visible') return;
    if (link.fallback) window.location.href = link.fallback;
    else onNoHandler?.();
  }, 1600);
}
