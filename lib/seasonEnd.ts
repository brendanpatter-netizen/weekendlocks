// lib/seasonEnd.ts
// The 2026 WeekendLocks season ends with the last regular-season NFL game
// (NFL week 18, Jan 9-10, 2027) — no NFL or college playoffs. This is the
// close of that final NFL week (Tue Jan 12, 10:00 UTC); once it passes there
// are no further weeks, and the UI says the season is complete rather than
// "check back soon".
export const SEASON_END_ISO = "2027-01-12T10:00:00.000Z";

export function isSeasonOver(now: number = Date.now()): boolean {
  return now >= Date.parse(SEASON_END_ISO);
}
