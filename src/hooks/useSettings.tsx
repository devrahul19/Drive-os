import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Settings } from '../types';
import { loadJSON, saveJSON } from '../lib/storage';
import { systemUses24h } from '../lib/format';
import { flavor } from '../platform';

const KEY = 'driveos.settings.v1';

const defaults = (): Settings => ({
  clock24h: systemUses24h(),
  units: 'metric',
  navProvider: flavor === 'ios' ? 'apple' : 'google',
  home: '',
  work: '',
  weatherCity: null,
  keepAwake: true,
  bootAnimation: true,
  showSpeed: true,
  favorites: [],
  recents: [],
});

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  reset: () => void;
  addRecent: (destination: string) => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => loadJSON(KEY, defaults()));

  useEffect(() => saveJSON(KEY, settings), [settings]);

  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setSettings(defaults()), []);
  const addRecent = useCallback(
    (destination: string) =>
      setSettings((s) => ({
        ...s,
        recents: [destination, ...s.recents.filter((r) => r.toLowerCase() !== destination.toLowerCase())].slice(0, 6),
      })),
    [],
  );

  const value = useMemo(() => ({ settings, update, reset, addRecent }), [settings, update, reset, addRecent]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside <SettingsProvider>');
  return ctx;
}
