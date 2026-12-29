# DRIVE OS

A glass-UI driving dashboard that runs as an installable **web app (PWA)** on iPhone and Android.
React + TypeScript + Vite + Tailwind CSS + Lucide. No Xcode, no Android Studio, no app store.

## Features
- **Look & feel:** glassmorphism over an animated wallpaper, glossy app tiles, staggered entrance, zoom-from-icon screen transitions, spring press feedback, cold-start boot animation (toggle in Settings).
- **Dashboard:** live clock, weather (Open-Meteo), live GPS speed + heading, battery chip (Android Chrome), offline indicator, navigation card, music card, app grid.
- **Navigation:** hands off to Apple Maps / Google Maps / Waze (turn-by-turn happens in those apps); nearby search; Home / Work; recents.
- **Music:** launch Apple Music (iOS) or YouTube Music (Android) and Spotify.
- **Phone:** dial pad, favourites, one-tap calling.
- **Siri / Google Assistant:** setup steps and example commands.
- **PWA:** standalone full screen, offline app shell, keeps the screen awake (iOS 16.4+ / Android Chrome), safe-area aware, portrait + landscape.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build (service worker runs here)
npm run icons      # regenerate the PWA icons
```

## Deploy (free, automatic)
This repo includes `.github/workflows/deploy-pages.yml`.
1. Push to GitHub (branch `main`).
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. The workflow publishes the site; your URL is `https://<username>.github.io/<repo-name>/`.

Any static host also works (Cloudflare Pages, Netlify, Vercel): build command `npm run build`, output `dist`.
The build uses relative paths, so it works at a domain root or a sub-path.

## Install on your phone
HTTPS is required for installing, location and the service worker; the GitHub Pages URL is HTTPS.
- **iPhone:** open the URL in **Safari** → Share → **Add to Home Screen**.
- **Android:** open in **Chrome** → menu → **Install app** / **Add to Home screen**.
Launch it from the Home Screen for full screen. Allow Location when asked (or pick a city in Settings).

## Limits of a web app
- Can't hide the iPhone status bar / home indicator, and can't replace the home screen.
- Navigation and music are hand-offs: no turn-by-turn inside DRIVE OS, and the play/pause/next buttons are placeholders (browsers can't control other apps' playback).
- Can't start Siri / Assistant, read contacts (iOS), or vibrate on iPhone.
- iOS clears a web app's local data if it's unused for several weeks; settings may need re-entering.

## Layout
```
src/
  platform/    flavor detection (iOS/Android), haptics, location, battery
  lib/         links (URL schemes), weather, format, storage, origin
  hooks/       settings, toast, clock, weather, speed, wake lock, environment
  components/  Wallpaper, AppIcon, Clock, WeatherCard, NavigationCard, MusicCard, SystemChips, BootScreen, Panel
  views/       Home, Navigation, Music, Phone, Siri/Assistant, Settings
public/        manifest.json, sw.js, icons
```
