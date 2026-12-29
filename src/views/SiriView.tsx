import { useState } from 'react';
import { Mic } from 'lucide-react';
import { Panel } from '../components/Panel';
import { assistantName, flavor } from '../platform';
import { haptic } from '../platform/haptics';

const EXAMPLES = [
  { group: 'Navigate', lines: ['“Navigate home”', '“Find gas stations nearby”', '“How long to get to work?”'] },
  { group: 'Music', lines: ['“Play my driving playlist”', '“Skip this song”', '“Play Spotify”'] },
  { group: 'Calls & messages', lines: ['“Call Mom”', '“Text Alex I’m on my way”', '“Read my messages”'] },
];

export function SiriView({ onBack }: { onBack: () => void }) {
  const [hint, setHint] = useState(false);

  return (
    <Panel title={assistantName} onBack={onBack}>
      <div className="flex flex-col items-center gap-6 landscape:flex-row landscape:items-start landscape:gap-8">
        <div className="flex w-full shrink-0 flex-col items-center gap-4 landscape:w-[42%]">
          <button
            type="button"
            onClick={() => { haptic.heavy(); setHint(true); }}
            aria-label="Voice assistant"
            className="press relative my-8 grid h-[200px] w-[200px] place-items-center rounded-full landscape:my-6 landscape:h-[150px] landscape:w-[150px]"
          >
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-[#7a5cff]/50" />
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-[#2fb7ff]/40 [animation-delay:1.1s]" />
            <span className="spin-slow absolute inset-3 rounded-full bg-[conic-gradient(from_200deg,#2fb7ff,#7a5cff,#ff4f9a,#2fb7ff)] blur-[3px]" />
            <span className="absolute inset-[18px] grid place-items-center rounded-full bg-black/55 backdrop-blur-sm">
              <Mic className="h-16 w-16 text-white" strokeWidth={1.7} />
            </span>
          </button>
          <div className="min-h-[72px] max-w-[320px] text-center">
            {hint ? (
              <>
                <div className="text-[18px] font-semibold">Say “{flavor === 'ios' ? 'Hey Siri' : 'Hey Google'}”</div>
                <div className="mt-1 text-[14px] leading-snug text-label-2">
                  {flavor === 'ios' ? 'or hold the side button.' : 'or long-press the power button / home gesture.'} Apps can’t start the assistant for you — the OS reserves that.
                </div>
              </>
            ) : (
              <div className="text-[15px] text-label-2">Tap for how to talk to {assistantName} while driving</div>
            )}
          </div>
        </div>

        <div className="flex w-full flex-col gap-4">
          <div className="rounded-2xl glass-2 p-4">
            <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-label-2">Set up hands-free</h2>
            {flavor === 'ios' ? (
              <ol className="list-decimal space-y-1.5 pl-5 text-[15px] leading-snug">
                <li>Settings → Siri (or Siri &amp; Search).</li>
                <li>Turn on “Listen for ‘Hey Siri’”.</li>
                <li>Allow Siri when locked, so it works with the phone mounted.</li>
                <li>Settings → Accessibility → Touch → Back Tap can add a tap shortcut for Siri.</li>
              </ol>
            ) : (
              <ol className="list-decimal space-y-1.5 pl-5 text-[15px] leading-snug">
                <li>Open the Google app → your profile → Settings → Google Assistant.</li>
                <li>Turn on “Hey Google” and train Voice Match.</li>
                <li>Allow Assistant on the lock screen, so it works with the phone mounted.</li>
              </ol>
            )}
          </div>
          {EXAMPLES.map((e) => (
            <div key={e.group} className="rounded-2xl glass-2 p-4">
              <h2 className="mb-2 text-[13px] font-semibold uppercase tracking-wide text-label-2">{e.group}</h2>
              <ul className="space-y-1 text-[16px] font-medium">
                {e.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
