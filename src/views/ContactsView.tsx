import { useEffect, useMemo, useState } from 'react';
import { Phone, Search, UserRound } from 'lucide-react';
import { Panel, LargeButton } from '../components/Panel';
import { loadContacts, type PhoneContact } from '../platform/contacts';
import { haptic } from '../platform/haptics';
import { openLink, phoneLinks } from '../lib/links';

/** Real address-book browser (native app only). Tap a contact to call; contacts with several numbers expand. */
export function ContactsView({ onBack }: { onBack: () => void }) {
  const [contacts, setContacts] = useState<PhoneContact[] | null>(null);
  const [error, setError] = useState<'denied' | 'failed' | null>(null);
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = () => {
    setError(null);
    loadContacts()
      .then(setContacts)
      .catch((e: Error) => setError(e.message === 'denied' ? 'denied' : 'failed'));
  };
  useEffect(load, []);

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = needle ? (contacts ?? []).filter((c) => c.name.toLowerCase().includes(needle) || c.numbers.some((n) => n.replace(/\D/g, '').includes(needle.replace(/\D/g, '') || '§'))) : (contacts ?? []);
    return list.slice(0, 150);
  }, [contacts, query]);

  const call = (n: string) => {
    haptic.heavy();
    void openLink(phoneLinks.call(n));
  };

  return (
    <Panel title="Contacts" onBack={onBack}>
      {error ? (
        <div className="mx-auto mt-8 flex max-w-sm flex-col items-center gap-4 text-center">
          <UserRound className="h-12 w-12 text-label-2" />
          <p className="text-[16px] leading-snug text-label-2">
            {error === 'denied' ? 'Contacts access is off. Allow it for DRIVE OS in your phone’s Settings, then try again.' : 'Couldn’t read your contacts.'}
          </p>
          <LargeButton tone="accent" onClick={load}>Try again</LargeButton>
        </div>
      ) : !contacts ? (
        <div className="mt-16 text-center text-label-2">Loading contacts…</div>
      ) : (
        <div className="mx-auto flex max-w-[640px] flex-col gap-3">
          <label className="glass-2 flex min-h-[56px] items-center gap-3 rounded-2xl px-4">
            <Search className="h-5 w-5 text-label-2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search contacts" aria-label="Search contacts" autoCorrect="off" className="min-w-0 flex-1 bg-transparent py-3 text-[17px] text-white placeholder:text-label-3 focus:outline-none" />
          </label>
          {shown.length === 0 ? (
            <p className="mt-6 text-center text-label-2">{contacts.length ? 'No matches' : 'No contacts with phone numbers'}</p>
          ) : (
            <ul className="glass-2 overflow-hidden rounded-2xl">
              {shown.map((c) => (
                <li key={c.id} className="border-b border-white/5 last:border-0">
                  <button
                    type="button"
                    onClick={() => (c.numbers.length === 1 ? call(c.numbers[0]) : setExpanded(expanded === c.id ? null : c.id))}
                    className="press flex min-h-[60px] w-full items-center gap-3 px-4 text-left"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-b from-white/25 to-white/10 text-[16px] font-semibold">{c.name[0]?.toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[17px] font-semibold">{c.name}</span>
                      <span className="block truncate text-[13px] text-label-2">{c.numbers.length === 1 ? c.numbers[0] : `${c.numbers.length} numbers`}</span>
                    </span>
                    <Phone className="h-5 w-5 text-[#30d158]" fill="currentColor" />
                  </button>
                  {expanded === c.id &&
                    c.numbers.map((n) => (
                      <button key={n} type="button" onClick={() => call(n)} className="press flex min-h-[52px] w-full items-center gap-3 border-t border-white/5 bg-white/[0.04] pl-[68px] pr-4 text-left text-[16px]">
                        <span className="flex-1 truncate">{n}</span>
                        <Phone className="h-4 w-4 text-[#30d158]" fill="currentColor" />
                      </button>
                    ))}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Panel>
  );
}
