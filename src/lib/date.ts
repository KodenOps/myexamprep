export function dayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDayKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, (month || 1) - 1, day || 1, 12, 0, 0, 0);
}

export function shiftDayKey(key: string, deltaDays: number): string {
  const date = parseDayKey(key);
  date.setDate(date.getDate() + deltaDays);
  return dayKey(date);
}

export function daysAgoKey(days: number, from: string = dayKey()): string {
  return shiftDayKey(from, -days);
}

export function lastNDays(count: number, end: string = dayKey()): string[] {
  return Array.from({ length: count }, (_, index) => shiftDayKey(end, index - (count - 1)));
}

export function humanDay(key: string, today: string = dayKey()): string {
  if (key === today) return 'Today';
  if (key === shiftDayKey(today, -1)) return 'Yesterday';
  if (key === shiftDayKey(today, 1)) return 'Tomorrow';
  return parseDayKey(key).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}

export function humanDayLong(key: string): string {
  return parseDayKey(key).toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function humanDayFull(key: string, today: string = dayKey()): string {
  if (key === today) return 'Today';
  if (key === shiftDayKey(today, -1)) return 'Yesterday';
  return parseDayKey(key).toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function calcStreak(activeDays: Set<string>, today: string = dayKey()): { current: number; longest: number } {
  let current = 0;
  let cursor = activeDays.has(today) ? today : shiftDayKey(today, -1);
  while (activeDays.has(cursor)) {
    current += 1;
    cursor = shiftDayKey(cursor, -1);
  }

  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const key of [...activeDays].sort()) {
    run = previous && shiftDayKey(previous, 1) === key ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = key;
  }

  return { current, longest: Math.max(longest, current) };
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':');
}

export function greetingForNow(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
