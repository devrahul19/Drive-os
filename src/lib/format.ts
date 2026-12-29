export interface TimeParts {
  time: string;
  period: string; // "AM" / "PM" or ""
}

export function formatTime(date: Date, clock24h: boolean): TimeParts {
  const parts = new Intl.DateTimeFormat(undefined, {
    hour: clock24h ? '2-digit' : 'numeric',
    minute: '2-digit',
    hour12: !clock24h,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return { time: `${get('hour')}:${get('minute')}`, period: clock24h ? '' : get('dayPeriod').toUpperCase() };
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
}

export function systemUses24h(): boolean {
  return !new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
