// lib/doubleLock.ts
// One-off weeks where members get two NFL locks because there's no college
// slate. Listed by the NFL week's opening date (UTC, YYYY-MM-DD) rather than
// week number, so an entry can never come back around next season. The
// exception ends by itself when that week closes.
const NFL_DOUBLE_LOCK_OPENS = [
  "2026-12-08", // NFL week 14
];

export function isNflDoubleLockWeek(week: { opensAt: string } | null | undefined): boolean {
  return !!week && NFL_DOUBLE_LOCK_OPENS.includes(week.opensAt.slice(0, 10));
}
