import { App } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar } from '@capacitor/status-bar';
import { isNative } from './index';

/** One-time native shell setup: immersive full-screen + hand-off from the native splash. */
export async function initNativeShell(): Promise<void> {
  if (!isNative) return;
  try {
    await StatusBar.hide();
  } catch {
    /* some devices refuse — non-fatal */
  }
  // The native splash is plain black; keep it up until React has painted, then reveal the boot animation.
  requestAnimationFrame(() => requestAnimationFrame(() => void SplashScreen.hide({ fadeOutDuration: 200 }).catch(() => {})));
}

/** Android hardware/gesture back button. Return true from the handler if you consumed it. */
export function onHardwareBack(handler: () => boolean): () => void {
  if (!isNative) return () => {};
  let remove: (() => void) | undefined;
  void App.addListener('backButton', () => {
    if (!handler()) void App.minimizeApp();
  }).then((h) => (remove = () => void h.remove()));
  return () => remove?.();
}
