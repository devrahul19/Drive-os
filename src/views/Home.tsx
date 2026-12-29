import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AudioLines, BookUser, Map, MapPinned, Mic, Music2, Navigation, Phone, Settings as SettingsIcon } from 'lucide-react';
import type { Origin, ViewId } from '../types';
import { AppIcon, type AppIconSpec } from '../components/AppIcon';
import { Clock } from '../components/Clock';
import { WeatherCard } from '../components/WeatherCard';
import { NavigationCard } from '../components/NavigationCard';
import { MusicCard } from '../components/MusicCard';
import { SystemChips } from '../components/SystemChips';
import { mapLinks, musicLinks, openLink, primaryMusicName, type Link } from '../lib/links';
import { originFrom } from '../lib/origin';
import { useToast } from '../hooks/useToast';
import { assistantName, flavor } from '../platform';

interface Props {
  ready: boolean;
  openView: (v: ViewId, origin?: Origin) => void;
}

type AppEntry = AppIconSpec & { link?: Link; run: (e: MouseEvent<HTMLButtonElement>) => void };

export function Home({ ready, openView }: Props) {
  const { toast } = useToast();
  const pager = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const el = pager.current;
    if (!el) return;
    const onScroll = () => setPage(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);
  const goToPage = (i: number) => pager.current?.scrollTo({ left: i * (pager.current?.clientWidth ?? 0), behavior: 'smooth' });

  const launch = (link: Link) => openLink(link);

  const apps: AppEntry[] =
    flavor === 'ios'
      ? [
          { id: 'maps', label: 'Maps', icon: Map, from: '#6ee79a', to: '#1fa84a', link: mapLinks.open('apple'), run: () => launch(mapLinks.open('apple')) },
          { id: 'gmaps', label: 'Google Maps', icon: MapPinned, from: '#6ba6ff', to: '#2a63e0', link: mapLinks.open('google'), run: () => launch(mapLinks.open('google')) },
          { id: 'music', label: primaryMusicName, icon: Music2, from: '#ff6a80', to: '#f01f45', link: musicLinks.primary, run: () => launch(musicLinks.primary) },
          { id: 'spotify', label: 'Spotify', icon: AudioLines, from: '#3fe582', to: '#139a45', link: musicLinks.spotify, run: () => launch(musicLinks.spotify) },
        ]
      : [
          { id: 'gmaps', label: 'Maps', icon: MapPinned, from: '#6ba6ff', to: '#2a63e0', link: mapLinks.open('google'), run: () => launch(mapLinks.open('google')) },
          { id: 'waze', label: 'Waze', icon: Navigation, from: '#62d8f5', to: '#1b9fd6', link: mapLinks.open('waze'), run: () => launch(mapLinks.open('waze')) },
          { id: 'music', label: primaryMusicName, icon: Music2, from: '#ff6a80', to: '#f01f45', link: musicLinks.primary, run: () => launch(musicLinks.primary) },
          { id: 'spotify', label: 'Spotify', icon: AudioLines, from: '#3fe582', to: '#139a45', link: musicLinks.spotify, run: () => launch(musicLinks.spotify) },
        ];

  apps.push(
    { id: 'phone', label: 'Phone', icon: Phone, from: '#5cea7e', to: '#22b24a', run: (e) => openView('phone', originFrom(e)) },
    {
      id: 'contacts',
      label: 'Contacts',
      icon: BookUser,
      from: '#ffc15a',
      to: '#f08a00',
      run: () => {
        toast('Opening Contacts…');
        openLink({ url: 'contacts://' }, () => toast('iOS wouldn’t open Contacts from a web app. Use Phone favorites, or ask Siri: “Call …”.'));
      },
    },
    { id: 'assistant', label: assistantName, icon: Mic, from: '#9a8bff', to: '#4b3fe0', run: (e) => openView('siri', originFrom(e)) },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, from: '#b4b4bc', to: '#63636b', run: (e) => openView('settings', originFrom(e)) },
  );

  const grid = (
    <div className="grid w-full grid-cols-4 content-center gap-x-4 gap-y-4">
      {apps.map((a, i) => (
        <AppIcon key={a.id} spec={a} index={i + 3} onClick={a.run} />
      ))}
    </div>
  );

  const cards = (
    <div className="grid h-full w-full gap-3 landscape:grid-cols-2 landscape:gap-4">
      <div className="rise min-h-0" style={{ ['--i' as string]: 3 }}>
        <NavigationCard onSearch={(e) => openView('navigation', originFrom(e))} onOpenSettings={() => openView('settings')} />
      </div>
      <div className="rise min-h-0" style={{ ['--i' as string]: 4 }}>
        <MusicCard onOpen={(e) => openView('music', originFrom(e))} />
      </div>
    </div>
  );

  return (
    <main
      data-ready={ready}
      className="safe-pad no-scrollbar relative z-10 flex h-full flex-col gap-3 overflow-y-auto overscroll-contain landscape:flex-row landscape:gap-5 landscape:overflow-hidden"
    >
      <aside className="flex shrink-0 flex-col gap-3 landscape:w-[38%] landscape:max-w-[380px] landscape:justify-between">
        <div className="flex flex-col gap-3">
          <div className="rise" style={{ ['--i' as string]: 0 }}>
            <SystemChips />
          </div>
          <div className="rise" style={{ ['--i' as string]: 1 }}>
            <Clock />
          </div>
        </div>
        <div className="rise" style={{ ['--i' as string]: 2 }}>
          <WeatherCard onOpenSettings={() => openView('settings')} />
        </div>
      </aside>

      <section className="relative flex min-h-0 min-w-0 flex-1 flex-col portrait:gap-3 landscape:gap-2">
        <div
          ref={pager}
          className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 portrait:justify-between landscape:snap-x landscape:snap-mandatory landscape:flex-row landscape:gap-0 landscape:overflow-x-auto landscape:overscroll-x-contain"
        >
          <div className="order-2 flex shrink-0 items-center landscape:order-1 landscape:w-full landscape:snap-start landscape:px-0.5">{grid}</div>
          <div className="order-1 min-h-[262px] shrink-0 landscape:order-2 landscape:min-h-0 landscape:w-full landscape:snap-start landscape:px-0.5 portrait:flex-1">{cards}</div>
        </div>

        <div className="rise hidden items-center justify-center gap-2 landscape:flex" style={{ ['--i' as string]: 12 }} role="tablist" aria-label="Home pages">
          {[0, 1].map((i) => (
            <button key={i} role="tab" aria-selected={page === i} aria-label={i === 0 ? 'Apps' : 'Navigation and music'} onClick={() => goToPage(i)} className="grid h-6 w-6 place-items-center">
              <span className={`h-2 rounded-full transition-all duration-500 ${page === i ? 'w-5 bg-white' : 'w-2 bg-white/30'}`} />
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
