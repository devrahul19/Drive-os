import { useState } from 'react';
import { Clock, Coffee, Fuel, Hospital, ParkingSquare, Search, UtensilsCrossed, Zap, X, Navigation } from 'lucide-react';
import { Panel } from '../components/Panel';
import { useSettings } from '../hooks/useSettings';
import { mapLinks, openLink } from '../lib/links';
import type { MapProvider } from '../types';
import { flavor } from '../platform';
import { haptic } from '../platform/haptics';

const NEARBY = [
  { label: 'Gas', query: 'gas stations', icon: Fuel },
  { label: 'Charging', query: 'EV charging stations', icon: Zap },
  { label: 'Coffee', query: 'coffee', icon: Coffee },
  { label: 'Food', query: 'restaurants', icon: UtensilsCrossed },
  { label: 'Parking', query: 'parking', icon: ParkingSquare },
  { label: 'Hospital', query: 'hospital', icon: Hospital },
];

const ALL_PROVIDERS: { id: MapProvider; label: string; color: string }[] = [
  { id: 'apple', label: 'Apple Maps', color: 'bg-[#34c759] text-black shadow-[0_10px_24px_-10px_#34c759]' },
  { id: 'google', label: 'Google Maps', color: 'bg-[#4285f4] text-white shadow-[0_10px_24px_-10px_#4285f4]' },
  { id: 'waze', label: 'Waze', color: 'bg-[#33ccff] text-black shadow-[0_10px_24px_-10px_#33ccff]' },
];
const PROVIDERS = ALL_PROVIDERS.filter((p) => flavor === 'ios' || p.id !== 'apple');
const providerName = (id: MapProvider) => ALL_PROVIDERS.find((p) => p.id === id)?.label ?? 'Maps';

export function NavigationView({ onBack }: { onBack: () => void }) {
  const { settings, update, addRecent } = useSettings();
  const [query, setQuery] = useState('');
  const dest = query.trim();

  const start = (provider: MapProvider, destination = dest) => {
    if (!destination) return;
    haptic.tap();
    addRecent(destination);
    void openLink(mapLinks.directions(provider, destination));
  };

  return (
    <Panel title="Navigation" onBack={onBack}>
      <div className="flex flex-col gap-5 landscape:grid landscape:grid-cols-[1.15fr_1fr] landscape:gap-6">
        <div className="flex flex-col gap-4">
          <label className="flex min-h-[64px] items-center gap-3 glass-2 rounded-2xl px-4">
            <Search className="h-6 w-6 shrink-0 text-label-2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && start(settings.navProvider)}
              placeholder="Search destination or address"
              enterKeyHint="go"
              autoCapitalize="words"
              autoCorrect="off"
              aria-label="Destination"
              className="min-w-0 flex-1 bg-transparent py-4 text-[19px] font-medium text-white placeholder:text-label-3 focus:outline-none"
            />
            {query && (
              <button type="button" aria-label="Clear" onClick={() => setQuery('')} className="press grid h-8 w-8 place-items-center rounded-full bg-white/15">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>

          <div className={`grid gap-3 ${PROVIDERS.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {PROVIDERS.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={!dest}
                onClick={() => start(p.id)}
                className={`press flex min-h-[72px] flex-col items-center justify-center gap-0.5 rounded-2xl px-3 font-semibold disabled:opacity-35 ${p.color}`}
              >
                <span className="flex items-center gap-2 text-[17px]">
                  <Navigation className="h-5 w-5" fill="currentColor" /> Go
                </span>
                <span className="text-[13px] font-medium opacity-80">{p.label}</span>
              </button>
            ))}
          </div>
          <p className="px-1 text-[13px] leading-snug text-label-2">
            Directions open in the Maps app you choose — DRIVE OS hands off to it, it doesn’t navigate itself. Tip: tap the
            keyboard’s mic to dictate a destination.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <h2 className="mb-2.5 px-1 text-[13px] font-semibold uppercase tracking-wide text-label-2">
              Search nearby · {providerName(settings.navProvider)}
            </h2>
            <div className="grid grid-cols-3 gap-2.5">
              {NEARBY.map(({ label, query: q, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => { haptic.tap(); void openLink(mapLinks.search(settings.navProvider, q)); }}
                  className="press flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl glass-2 text-[14px] font-semibold"
                >
                  <Icon className="h-6 w-6 text-accent" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {settings.recents.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center justify-between px-1">
                <h2 className="text-[13px] font-semibold uppercase tracking-wide text-label-2">Recent</h2>
                <button type="button" onClick={() => update({ recents: [] })} className="press text-[14px] font-medium text-accent">
                  Clear
                </button>
              </div>
              <ul className="overflow-hidden rounded-2xl glass-2">
                {settings.recents.map((r) => (
                  <li key={r} className="border-b border-white/5 last:border-0">
                    <button type="button" onClick={() => start(settings.navProvider, r)} className="press flex min-h-[56px] w-full items-center gap-3 px-4 text-left">
                      <Clock className="h-5 w-5 shrink-0 text-label-2" />
                      <span className="truncate text-[17px] font-medium">{r}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}
