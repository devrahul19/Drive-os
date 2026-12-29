import type { Units, WeatherCity } from '../types';
import { loadRaw, saveJSON } from './storage';

/**
 * Weather: Open-Meteo (https://open-meteo.com) — free, keyless, CORS-enabled.
 * Place names: BigDataCloud client reverse-geocoding (free, keyless) for the
 * device-location case; Open-Meteo's geocoding API for manual city search.
 * Only rounded coordinates are sent. If anything fails, the last good reading
 * is shown from localStorage and marked stale.
 */
export type Sky = 'clear' | 'partly' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export interface WeatherData {
  temp: number;
  feelsLike: number;
  high: number;
  low: number;
  label: string;
  sky: Sky;
  isDay: boolean;
  place: string;
  units: Units;
  fetchedAt: number;
}

const CACHE_KEY = 'driveos.weather.v1';

/** WMO weather interpretation codes -> label + icon family. */
function describe(code: number): { label: string; sky: Sky } {
  if (code === 0) return { label: 'Clear', sky: 'clear' };
  if (code === 1) return { label: 'Mostly Clear', sky: 'clear' };
  if (code === 2) return { label: 'Partly Cloudy', sky: 'partly' };
  if (code === 3) return { label: 'Overcast', sky: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Fog', sky: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', sky: 'drizzle' };
  if (code >= 61 && code <= 67) return { label: 'Rain', sky: 'rain' };
  if (code >= 71 && code <= 77) return { label: 'Snow', sky: 'snow' };
  if (code >= 80 && code <= 82) return { label: 'Showers', sky: 'rain' };
  if (code === 85 || code === 86) return { label: 'Snow Showers', sky: 'snow' };
  if (code >= 95) return { label: 'Thunderstorm', sky: 'storm' };
  return { label: 'Unknown', sky: 'cloudy' };
}

export function readCache(): WeatherData | null {
  return loadRaw<WeatherData>(CACHE_KEY);
}

async function getJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

async function reverseGeocode(lat: number, lon: number, signal?: AbortSignal): Promise<string> {
  try {
    const r = await getJSON<{ city?: string; locality?: string; principalSubdivision?: string }>(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&localityLanguage=en`,
      signal,
    );
    return r.city || r.locality || r.principalSubdivision || 'Current Location';
  } catch {
    return 'Current Location';
  }
}

interface ForecastResponse {
  current: { temperature_2m: number; apparent_temperature: number; weather_code: number; is_day: number };
  daily: { temperature_2m_max: number[]; temperature_2m_min: number[] };
}

export async function fetchWeather(
  lat: number,
  lon: number,
  units: Units,
  placeName?: string,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const unit = units === 'imperial' ? 'fahrenheit' : 'celsius';
  const [forecast, place] = await Promise.all([
    getJSON<ForecastResponse>(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}` +
        `&current=temperature_2m,apparent_temperature,weather_code,is_day` +
        `&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto&temperature_unit=${unit}`,
      signal,
    ),
    placeName ? Promise.resolve(placeName) : reverseGeocode(lat, lon, signal),
  ]);
  const { label, sky } = describe(forecast.current.weather_code);
  const data: WeatherData = {
    temp: Math.round(forecast.current.temperature_2m),
    feelsLike: Math.round(forecast.current.apparent_temperature),
    high: Math.round(forecast.daily.temperature_2m_max[0]),
    low: Math.round(forecast.daily.temperature_2m_min[0]),
    label,
    sky,
    isDay: forecast.current.is_day === 1,
    place,
    units,
    fetchedAt: Date.now(),
  };
  saveJSON(CACHE_KEY, data);
  return data;
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<WeatherCity[]> {
  if (query.trim().length < 2) return [];
  const r = await getJSON<{ results?: { name: string; admin1?: string; country_code?: string; latitude: number; longitude: number }[] }>(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=en&format=json`,
    signal,
  );
  return (r.results ?? []).map((c) => ({
    name: [c.name, c.admin1, c.country_code].filter(Boolean).join(', '),
    lat: c.latitude,
    lon: c.longitude,
  }));
}
