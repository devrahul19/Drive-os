import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchWeather, readCache, type WeatherData } from '../lib/weather';
import { getPosition, LocationDenied } from '../platform/location';
import { useSettings } from './useSettings';

export type WeatherStatus = 'loading' | 'ready' | 'stale' | 'denied' | 'error';

const REFRESH_MS = 15 * 60 * 1000;

export function useWeather() {
  const { settings } = useSettings();
  const { weatherCity, units } = settings;
  const [data, setData] = useState<WeatherData | null>(() => readCache());
  const [status, setStatus] = useState<WeatherStatus>(() => (readCache() ? 'stale' : 'loading'));
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      let result: WeatherData;
      if (weatherCity) {
        result = await fetchWeather(weatherCity.lat, weatherCity.lon, units, weatherCity.name.split(',')[0], ac.signal);
      } else {
        const pos = await getPosition();
        result = await fetchWeather(pos.coords.latitude, pos.coords.longitude, units, undefined, ac.signal);
      }
      if (ac.signal.aborted) return;
      setData(result);
      setStatus('ready');
    } catch (err) {
      if (ac.signal.aborted) return;
      const denied = err instanceof LocationDenied;
      setStatus(denied ? 'denied' : 'error');
    }
  }, [weatherCity, units]);

  useEffect(() => {
    setStatus((s) => (s === 'ready' ? 'ready' : data ? 'stale' : 'loading'));
    refresh();
    const interval = window.setInterval(refresh, REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      abortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);

  return { data, status, refresh };
}
