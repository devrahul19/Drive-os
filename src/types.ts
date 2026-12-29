export type ViewId = 'home' | 'navigation' | 'music' | 'phone' | 'contacts' | 'siri' | 'settings';
export type MapProvider = 'apple' | 'google' | 'waze';
export type Units = 'metric' | 'imperial';

export interface Favorite {
  id: string;
  name: string;
  number: string;
}

export interface WeatherCity {
  name: string;
  lat: number;
  lon: number;
}

export interface Settings {
  clock24h: boolean;
  units: Units;
  navProvider: MapProvider;
  home: string;
  work: string;
  weatherCity: WeatherCity | null; // null = use device location
  keepAwake: boolean;
  bootAnimation: boolean;
  showSpeed: boolean;
  favorites: Favorite[];
  recents: string[];
}

/** Screen position (px) a screen should zoom out of — the icon/card that was tapped. */
export interface Origin {
  x: number;
  y: number;
}
