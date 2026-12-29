import { useState } from 'react';
import { BookUser, Delete, Phone, Plus, Star, X } from 'lucide-react';
import { Panel, LargeButton } from '../components/Panel';
import { useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { openLink, phoneLinks } from '../lib/links';
import { haptic } from '../platform/haptics';
import { contactsSupported } from '../platform/contacts';
import { uid } from '../lib/format';

const KEYS = [
  ['1', ''], ['2', 'ABC'], ['3', 'DEF'],
  ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'],
  ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'],
  ['*', ''], ['0', '+'], ['#', ''],
] as const;

export function PhoneView({ onBack }: { onBack: () => void }) {
  const { settings, update } = useSettings();
  const { toast } = useToast();
  const [number, setNumber] = useState('');
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [favNumber, setFavNumber] = useState('');

  const press = (k: string) => {
    haptic.tap();
    setNumber((n) => (n.length < 20 ? n + k : n));
  };

  const saveFavorite = () => {
    if (!name.trim() || !favNumber.trim()) return;
    update({ favorites: [...settings.favorites, { id: uid(), name: name.trim(), number: favNumber.trim() }] });
    setName('');
    setFavNumber('');
    setAdding(false);
  };

  return (
    <Panel title="Phone" onBack={onBack}>
      <div className="flex flex-col gap-6 landscape:grid landscape:grid-cols-2 landscape:gap-6">
        {/* Dial pad */}
        <div className="mx-auto flex w-full max-w-[340px] flex-col gap-3">
          <div className="flex h-14 items-center justify-between glass-2 rounded-2xl px-4">
            <span className="min-w-0 truncate text-[28px] font-medium tabular-nums tracking-wide">{number || <span className="text-label-3">Enter number</span>}</span>
            {number && (
              <button
                type="button"
                aria-label="Delete digit"
                onClick={() => setNumber((n) => n.slice(0, -1))}
                onContextMenu={(e) => { e.preventDefault(); setNumber(''); }}
                className="press grid h-10 w-10 place-items-center rounded-full"
              >
                <Delete className="h-6 w-6 text-label-2" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {KEYS.map(([k, sub]) => (
              <button key={k} type="button" onClick={() => press(k === '0' ? '0' : k)} className="press flex h-[58px] flex-col items-center justify-center rounded-2xl glass-3 landscape:h-[50px]">
                <span className="text-[26px] font-medium leading-none">{k}</span>
                <span className="mt-0.5 h-2.5 text-[9px] font-semibold tracking-[0.14em] text-label-2">{sub === '+' ? '+' : sub}</span>
              </button>
            ))}
          </div>
          <LargeButton tone="green" disabled={!number} onClick={() => { haptic.heavy(); void openLink(phoneLinks.call(number)); }}>
            <Phone className="h-6 w-6" fill="currentColor" /> Call
          </LargeButton>
        </div>

        {/* Favorites + contacts */}
        <div className="flex flex-col gap-4">
          {!contactsSupported && (
            <LargeButton
              onClick={() => {
                void openLink(phoneLinks.contacts, () => toast('iOS wouldn’t open Contacts from here. Use favorites below, or ask Siri: “Call …”.'));
              }}
            >
              <BookUser className="h-6 w-6 text-[#ff9f0a]" /> Open Contacts
            </LargeButton>
          )}

          <div>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wide text-label-2">
                <Star className="h-3.5 w-3.5" /> Favorites
              </h2>
              <button type="button" onClick={() => setAdding((a) => !a)} className="press flex items-center gap-1 text-[15px] font-semibold text-accent">
                {adding ? 'Cancel' : (<><Plus className="h-4 w-4" /> Add</>)}
              </button>
            </div>

            {adding && (
              <div className="mb-3 flex flex-col gap-2.5 rounded-2xl glass-2 p-3">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Name" autoCapitalize="words" className="h-12 rounded-xl glass-3 px-4 text-white placeholder:text-label-3 focus:outline-none" />
                <input value={favNumber} onChange={(e) => setFavNumber(e.target.value)} placeholder="Phone number" aria-label="Phone number" inputMode="tel" className="h-12 rounded-xl glass-3 px-4 text-white placeholder:text-label-3 focus:outline-none" />
                <LargeButton tone="accent" disabled={!name.trim() || !favNumber.trim()} onClick={saveFavorite} className="!min-h-[50px]">
                  Save favorite
                </LargeButton>
              </div>
            )}

            {settings.favorites.length === 0 && !adding ? (
              <p className="glass-2 rounded-2xl px-4 py-5 text-center text-[14px] leading-snug text-label-2">
                Add the people you call most — one tap to dial. iOS doesn’t let web apps read your contacts, so favorites are stored on this device only.
              </p>
            ) : (
              <ul className="overflow-hidden rounded-2xl glass-2">
                {settings.favorites.map((f) => (
                  <li key={f.id} className="flex items-center border-b border-white/5 last:border-0">
                    <button type="button" onClick={() => { haptic.heavy(); void openLink(phoneLinks.call(f.number)); }} className="press flex min-h-[64px] min-w-0 flex-1 items-center gap-3 px-4 text-left">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#30d158]">
                        <Phone className="h-5 w-5 text-black" fill="currentColor" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-[17px] font-semibold">{f.name}</span>
                        <span className="block truncate text-[13px] text-label-2">{f.number}</span>
                      </span>
                    </button>
                    <button type="button" aria-label={`Remove ${f.name}`} onClick={() => update({ favorites: settings.favorites.filter((x) => x.id !== f.id) })} className="press grid h-14 w-14 place-items-center text-label-3">
                      <X className="h-5 w-5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Panel>
  );
}
