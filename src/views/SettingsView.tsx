import { useEffect, useState, type ReactNode } from 'react';
import { Check, LocateFixed, Search } from 'lucide-react';
import { Panel } from '../components/Panel';
import { useSettings } from '../hooks/useSettings';
import { isIOS, isStandalone } from '../hooks/useEnvironment';
import { flavor, isNative } from '../platform';
import { wakeLockSupported } from '../hooks/useWakeLock';
import { searchCities } from '../lib/weather';
import type { WeatherCity } from '../types';

export function SettingsView({ onBack }: { onBack: () => void }) {
  const { settings, update, reset } = useSettings();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Panel title="Settings" onBack={onBack}>
      <div className="mx-auto flex max-w-[640px] flex-col gap-5 pb-4">
        <Group title="Display">
          <Row label="24-hour clock">
            <Toggle checked={settings.clock24h} onChange={(v) => update({ clock24h: v })} label="24-hour clock" />
          </Row>
          <Row label="Temperature">
            <Segmented
              value={settings.units}
              onChange={(v) => update({ units: v })}
              options={[{ value: 'metric', label: '°C' }, { value: 'imperial', label: '°F' }]}
            />
          </Row>
          <Row label="Show speed" sub="Uses GPS while the dashboard is open">
            <Toggle checked={settings.showSpeed} onChange={(v) => update({ showSpeed: v })} label="Show speed" />
          </Row>
          <Row label="Keep screen awake" sub={wakeLockSupported ? undefined : 'Not supported on this device'}>
            <Toggle checked={settings.keepAwake && wakeLockSupported} disabled={!wakeLockSupported} onChange={(v) => update({ keepAwake: v })} label="Keep screen awake" />
          </Row>
        </Group>

        <Group title="Startup">
          <Row label="Boot animation">
            <Toggle checked={settings.bootAnimation} onChange={(v) => update({ bootAnimation: v })} label="Boot animation" />
          </Row>
        </Group>

        <Group title="Navigation">
          <Row label="Default Maps app">
            <Segmented
              value={settings.navProvider}
              onChange={(v) => update({ navProvider: v })}
              options={flavor === 'ios'
                ? [{ value: 'apple', label: 'Apple' }, { value: 'google', label: 'Google' }, { value: 'waze', label: 'Waze' }]
                : [{ value: 'google', label: 'Google' }, { value: 'waze', label: 'Waze' }]}
            />
          </Row>
          <TextRow label="Home" value={settings.home} placeholder="Home address" onChange={(v) => update({ home: v })} />
          <TextRow label="Work" value={settings.work} placeholder="Work address" onChange={(v) => update({ work: v })} />
        </Group>

        <WeatherLocation city={settings.weatherCity} onChange={(c) => update({ weatherCity: c })} />

        {!isNative && (
        <Group title="Install">
          <div className="px-4 py-3.5 text-[15px] leading-snug">
            {isStandalone() ? (
              <span className="flex items-center gap-2 font-medium text-[#30d158]">
                <Check className="h-5 w-5" /> Running as an installed app
              </span>
            ) : isIOS() ? (
              <>Tap the <b>Share</b> button in Safari, then <b>Add to Home Screen</b>. Launch DRIVE OS from the Home Screen for the full-screen experience.</>
            ) : (
              <>Open this page in Safari on your iPhone, then use Share → Add to Home Screen.</>
            )}
          </div>
        </Group>
        )}

        <div className="px-1">
          {confirmReset ? (
            <div className="flex gap-3">
              <button type="button" onClick={() => { reset(); setConfirmReset(false); }} className="press min-h-[52px] flex-1 rounded-2xl bg-[#ff453a] font-semibold">
                Erase all settings
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="press min-h-[52px] flex-1 rounded-2xl glass-3 font-semibold">
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="press min-h-[52px] w-full rounded-2xl glass-2 font-semibold text-[#ff453a]">
              Reset DRIVE OS…
            </button>
          )}
          <p className="mt-4 text-center text-[12px] text-label-3">DRIVE OS 1.0 · {isNative ? (flavor === 'ios' ? 'iOS app' : 'Android app') : 'Web app'} · Weather by Open-Meteo</p>
        </div>
      </div>
    </Panel>
  );
}

function WeatherLocation({ city, onChange }: { city: WeatherCity | null; onChange: (c: WeatherCity | null) => void }) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<WeatherCity[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      return;
    }
    const ac = new AbortController();
    const t = window.setTimeout(() => {
      searchCities(q, ac.signal)
        .then((r) => { setResults(r); setError(false); })
        .catch(() => { if (!ac.signal.aborted) setError(true); });
    }, 350);
    return () => { window.clearTimeout(t); ac.abort(); };
  }, [q]);

  return (
    <Group title="Weather location">
      <button type="button" onClick={() => onChange(null)} className="press flex min-h-[56px] w-full items-center gap-3 px-4 text-left">
        <LocateFixed className="h-5 w-5 text-accent" />
        <span className="flex-1 text-[17px] font-medium">Use my current location</span>
        {!city && <Check className="h-5 w-5 text-accent" />}
      </button>
      {city && (
        <div className="flex min-h-[56px] items-center gap-3 border-t border-white/5 px-4">
          <Check className="h-5 w-5 text-accent" />
          <span className="flex-1 truncate text-[17px] font-medium">{city.name}</span>
        </div>
      )}
      <label className="flex min-h-[56px] items-center gap-3 border-t border-white/5 px-4">
        <Search className="h-5 w-5 text-label-2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Or search for a city" aria-label="Search city" autoCorrect="off" className="min-w-0 flex-1 bg-transparent py-3 text-[17px] text-white placeholder:text-label-3 focus:outline-none" />
      </label>
      {error && <div className="border-t border-white/5 px-4 py-3 text-[14px] text-label-2">Couldn’t search — check your connection.</div>}
      {results.map((r) => (
        <button key={`${r.lat},${r.lon}`} type="button" onClick={() => { onChange(r); setQ(''); setResults([]); }} className="press flex min-h-[52px] w-full items-center border-t border-white/5 px-4 text-left text-[16px]">
          {r.name}
        </button>
      ))}
    </Group>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 px-4 text-[13px] font-semibold uppercase tracking-wide text-label-2">{title}</h2>
      <div className="overflow-hidden rounded-2xl glass-2 [&>*+*]:border-t [&>*+*]:border-white/5">{children}</div>
    </section>
  );
}

function Row({ label, sub, children }: { label: string; sub?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[60px] items-center justify-between gap-4 px-4">
      <div className="min-w-0">
        <div className="text-[17px] font-medium">{label}</div>
        {sub && <div className="text-[13px] text-label-2">{sub}</div>}
      </div>
      {children}
    </div>
  );
}

function TextRow({ label, value, placeholder, onChange }: { label: string; value: string; placeholder: string; onChange: (v: string) => void }) {
  return (
    <label className="flex min-h-[60px] items-center gap-4 px-4">
      <span className="w-14 shrink-0 text-[17px] font-medium">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={label} autoCapitalize="words" autoCorrect="off" className="min-w-0 flex-1 bg-transparent py-3 text-right text-[17px] text-white placeholder:text-label-3 focus:outline-none" />
    </label>
  );
}

function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)} className={`relative h-[34px] w-[58px] shrink-0 rounded-full transition-colors disabled:opacity-35 ${checked ? 'bg-[#30d158]' : 'bg-white/20'}`}>
      <span className={`absolute top-[3px] h-7 w-7 rounded-full bg-white shadow transition-all ${checked ? 'left-[27px]' : 'left-[3px]'}`} />
    </button>
  );
}

function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="flex rounded-xl bg-white/20 p-1">
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)} className={`min-h-[40px] min-w-[64px] rounded-lg px-3.5 text-[16px] font-semibold transition-colors ${value === o.value ? 'bg-white text-black' : 'text-white/80'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
