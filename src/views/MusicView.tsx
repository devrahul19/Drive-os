import { AudioLines, Music2 } from 'lucide-react';
import { Panel, LargeButton } from '../components/Panel';
import { Artwork, MusicControls } from '../components/MusicControls';
import { musicLinks, openLink, primaryMusicLongName } from '../lib/links';
import { flavor } from '../platform';

export function MusicView({ onBack }: { onBack: () => void }) {
  return (
    <Panel title="Music" onBack={onBack}>
      <div className="flex flex-col items-center gap-6 landscape:flex-row landscape:items-center landscape:gap-8">
        <Artwork className="w-[min(60vw,260px)] shrink-0 landscape:w-[min(38vh,200px)]" />
        <div className="flex w-full min-w-0 flex-col gap-5">
          <div className="text-center landscape:text-left">
            <div className="text-[26px] font-semibold leading-tight">Not Playing</div>
            <div className="text-[17px] text-label-2">Artist · Album</div>
          </div>
          <MusicControls size="lg" />
          <div className="grid grid-cols-2 gap-3">
            <LargeButton tone="red" onClick={() => void openLink(musicLinks.primary)}>
              <Music2 className="h-6 w-6" /> {primaryMusicLongName}
            </LargeButton>
            <LargeButton tone="green" onClick={() => void openLink(musicLinks.spotify)}>
              <AudioLines className="h-6 w-6" /> Spotify
            </LargeButton>
          </div>
          <p className="text-center text-[13px] leading-snug text-label-2 landscape:text-left">
            Track info and playback controls are placeholders: {flavor === 'ios' ? 'iOS' : 'Android'} doesn’t let third-party apps read or control what
            another music app is playing. Launch your player here, then use the notification shade / Control Center, your car, or your voice assistant.
          </p>
        </div>
      </div>
    </Panel>
  );
}
