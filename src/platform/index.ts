/**
 * Which phone's apps/URL schemes to target. This is a web app, so it's guessed from the user agent:
 * Android phones get Google Maps / Waze / YouTube Music / Assistant, everything else gets the iOS set.
 */
export type Flavor = 'ios' | 'android';

export const flavor: Flavor = /android/i.test(navigator.userAgent) ? 'android' : 'ios';
export const assistantName = flavor === 'ios' ? 'Siri' : 'Assistant';
