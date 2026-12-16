// lib/cfbWeeks.ts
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

// 2026 CFB: estimated open Tue Aug 25 10:00:00Z (last week of August). Must
// match the season=2026 rows in public.weeks (see
// supabase/migrations/2026-08-10f_*.sql) — update both together once the
// real schedule is published.
const CFB_SEASON_OPEN_UTC = new Date(Date.UTC(2026, 7, 25, 10, 0, 0)); // 2026-08-25T10:00:00Z (matches the 2026-09-20 Tuesday-10am DB shift)
// 19 weeks: the regular season is 1-15, then the College Football Playoff
// first round + quarterfinals (weeks 17, 19). The app season ends with the last
// NFL game (see lib/seasonEnd.ts), so the semifinals/title game are not played here.
export const cfbWeeks: WeekRangeISO[] = genWeeks(CFB_SEASON_OPEN_UTC, 19);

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

/** Reliable “current CFB week” in UTC */
export function getCurrentCfbWeek(at?: unknown): number {
  const t = toMillis(at);
  for (const w of cfbWeeks) if (t >= Date.parse(w.start) && t < Date.parse(w.end)) return w.week;
  if (t < Date.parse(cfbWeeks[0].start)) return cfbWeeks[0].week;
  return cfbWeeks[cfbWeeks.length - 1].week;
}

/** Back-compat: return Date objects so existing code can call .getTime() */
export function getWeekRange(week: number): { start: Date; end: Date } {
  const w = cfbWeeks.find((x) => x.week === week) ?? cfbWeeks[cfbWeeks.length - 1];
  return { start: new Date(w.start), end: new Date(w.end) };
}

/** If you need ISO strings explicitly */
export function getWeekIsoRange(week: number): { start: string; end: string } {
  const w = cfbWeeks.find((x) => x.week === week) ?? cfbWeeks[cfbWeeks.length - 1];
  return { start: w.start, end: w.end };
}

/** Back-compat alias some code may import */
export const getCfbWeekRange = getWeekRange;
