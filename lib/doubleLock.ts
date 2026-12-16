// lib/doubleLock.ts
// One-off weeks where members get two NFL locks because there's no college
// slate. Listed by the NFL week's opening date (UTC, YYYY-MM-DD) rather than
// week number, so an entry can never come back around next season. The
// exception ends by itself when that week closes.
const NFL_DOUBLE_LOCK_OPENS = [
  "2026-12-08", // NFL week 14
  "2026-12-22", // NFL week 16 (no playoff games Dec 22-29)
  "2027-01-05", // NFL week 18 (no playoff games Jan 5-12)
];

export function isNflDoubleLockWeek(week: { opensAt: string } | null | undefined): boolean {
  return !!week && NFL_DOUBLE_LOCK_OPENS.includes(week.opensAt.slice(0, 10));
}
