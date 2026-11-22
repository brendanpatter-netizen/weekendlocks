// lib/nflWeeks.ts
export type WeekRangeISO = { week: number; start: string; end: string };

// Generate weekly UTC windows as ISO strings (always 'Z')
function genWeeks(startUtc: Date, weeks: number): WeekRangeISO[] {
  const out: WeekRangeISO[] = [];
  for (let i = 0; i < weeks; i++) {
    const s = new Date(startUtc.getTime() + i * 7 * 86400000);
    const e = new Date(s.getTime() + 7 * 86400000);
    out.push({ week: i + 1, start: s.toISOString(), end: e.toISOString() });
  }
  return out;
}

// 2026 NFL: estimated kickoff Thu Sep 10 (Thursday after Labor Day) → open
// Tue Sep 8 10:00:00Z, weekly windows. Must match the season=2026 rows in
// public.weeks (see supabase/migrations/2026-08-10f_*.sql and the
// 2026-09-20 Tuesday-10am shift) — update both together once the real
// schedule is published. This window filters which games the picks page
// lists, so if it ends before the DB week does, the last game of the week
// (Monday Night Football, ~01:15Z Tuesday) silently vanishes from the list.
const NFL_SEASON_OPEN_UTC = new Date(Date.UTC(2026, 8, 8, 10, 0, 0)); // 2026-09-08T10:00:00Z
export const nflWeeks: WeekRangeISO[] = genWeeks(NFL_SEASON_OPEN_UTC, 18);

// --- helpers -----------------------------------------------------------------

function toMillis(at?: unknown): number {
  if (at instanceof Date) return at.getTime();
  if (typeof at === "number") return at;
  if (typeof at === "string") {
    const d = new Date(at);
    if (!Number.isNaN(d.getTime())) return d.getTime();
  }
  return Date.now();
}

/** Reliable “current NFL week” in UTC */
export function getCurrentWeek(at?: unknown): number {
  const t = toMillis(at);
  for (const w of nflWeeks) if (t >= Date.parse(w.start) && t < Date.parse(w.end)) return w.week;
  if (t < Date.parse(nflWeeks[0].start)) return nflWeeks[0].week;
  return nflWeeks[nflWeeks.length - 1].week;
}

/** Back-compat: return Date objects so existing code can call .getTime() */
export function getWeekRange(week: number): { start: Date; end: Date } {
  const w = nflWeeks.find((x) => x.week === week) ?? nflWeeks[nflWeeks.length - 1];
  return { start: new Date(w.start), end: new Date(w.end) };
}

/** If you need ISO strings explicitly */
export function getWeekIsoRange(week: number): { start: string; end: string } {
  const w = nflWeeks.find((x) => x.week === week) ?? nflWeeks[nflWeeks.length - 1];
  return { start: w.start, end: w.end };
}

/** Back-compat alias some code may import */
export const getNflWeekRange = getWeekRange;
