import type { MouseEvent } from 'react';
import { Artwork, MusicControls } from './MusicControls';

export function MusicCard({ onOpen }: { onOpen: (e: MouseEvent<HTMLElement>) => void }) {
  return (
    <section className="card flex h-full flex-col justify-between gap-3 p-4 portrait:flex-row portrait:items-center portrait:gap-2 portrait:p-3.5" aria-label="Music">
      <button type="button" onClick={onOpen} className="press flex min-w-0 flex-1 items-center gap-3 text-left landscape:gap-4">
        <Artwork className="w-14 shrink-0 landscape:w-16" />
        <span className="min-w-0">
          <span className="block truncate text-[17px] font-semibold landscape:text-[19px]">Not Playing</span>
          <span className="block truncate text-[14px] text-label-2">Open a music app</span>
        </span>
      </button>
      <MusicControls />
    </section>
  );
}
