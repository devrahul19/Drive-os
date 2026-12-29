import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Origin, ViewId } from './types';
import { Home } from './views/Home';
import { NavigationView } from './views/NavigationView';
import { MusicView } from './views/MusicView';
import { PhoneView } from './views/PhoneView';
import { ContactsView } from './views/ContactsView';
import { SiriView } from './views/SiriView';
import { SettingsView } from './views/SettingsView';
import { BootScreen } from './components/BootScreen';
import { Wallpaper } from './components/Wallpaper';
import { useSettings } from './hooks/useSettings';
import { useWakeLock } from './hooks/useWakeLock';
import { initNativeShell, onHardwareBack } from './platform/system';

type PanelId = Exclude<ViewId, 'home'>;
interface Active {
  id: PanelId;
  origin: Origin;
}

const CLOSE_MS = 300;

export default function App() {
  const { settings } = useSettings();
  useWakeLock(settings.keepAwake);

  // Boot animation: once per cold launch. `ready` lets the dashboard's entrance start as the boot screen fades.
  const [booting, setBooting] = useState(settings.bootAnimation);
  const [ready, setReady] = useState(!settings.bootAnimation);
  const endBoot = useCallback(() => setBooting(false), []);
  const startReveal = useCallback(() => setReady(true), []);

  const [active, setActive] = useState<Active | null>(null);
  const [closing, setClosing] = useState(false);
  const timer = useRef(0);
  const state = useRef({ active, closing });
  state.current = { active, closing };

  useEffect(() => void initNativeShell(), []);

  const open = useCallback((id: ViewId, origin?: Origin) => {
    if (id === 'home') return;
    window.clearTimeout(timer.current);
    setClosing(false);
    setActive({ id, origin: origin ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 } });
    window.history.pushState({ v: id }, '');
  }, []);

  const close = useCallback(() => {
    if (!state.current.active || state.current.closing) return;
    setClosing(true);
    timer.current = window.setTimeout(() => {
      setActive(null);
      setClosing(false);
    }, CLOSE_MS);
  }, []);

  // In-app Back pops the history entry that opening pushed (so the stack never grows); popstate then closes.
  const back = useCallback(() => {
    if (window.history.state?.v) window.history.back();
    else close();
  }, [close]);

  useEffect(() => {
    window.addEventListener('popstate', close);
    return () => window.removeEventListener('popstate', close);
  }, [close]);

  // Android back button/gesture: close a screen first; from the dashboard it minimises the app.
  useEffect(
    () =>
      onHardwareBack(() => {
        if (state.current.active && !state.current.closing) {
          back();
          return true;
        }
        return false;
      }),
    [back],
  );

  const origin = active?.origin;
  const originVars = origin ? ({ ['--ox' as string]: `${origin.x}px`, ['--oy' as string]: `${origin.y}px` } as CSSProperties) : undefined;

  return (
    <>
      <Wallpaper />
      {booting && <BootScreen onDone={endBoot} onLeaving={startReveal} />}

      <div className="home-shell relative h-full" data-receded={!!active && !closing} style={originVars}>
        <Home ready={ready} openView={open} />
      </div>

      {active && (
        <div className={`glass-sheet fixed inset-0 z-30 ${closing ? 'panel-exit' : 'panel-enter'}`} style={originVars}>
          {active.id === 'navigation' && <NavigationView onBack={back} />}
          {active.id === 'music' && <MusicView onBack={back} />}
          {active.id === 'phone' && <PhoneView onBack={back} />}
          {active.id === 'contacts' && <ContactsView onBack={back} />}
          {active.id === 'siri' && <SiriView onBack={back} />}
          {active.id === 'settings' && <SettingsView onBack={back} />}
        </div>
      )}
    </>
  );
}
