// lib/cfbPlayoff.ts
import { displayWeek } from "@/lib/weekLabel";

// The 2026-27 College Football Playoff takes over the college slate from the
// first-round weekend on: in these weeks the CFB picks page lists only
// playoff games (both teams in the 12-team field), not the bowl slate.
// Listed by the CFB week's opening date (UTC, YYYY-MM-DD) rather than week
// number so an entry can never come back around next season.
const CFP_ROUNDS: Record<string, string> = {
  "2026-12-15": "First Round", // Dec 18-19
  "2026-12-29": "Quarterfinals", // Dec 30 + Jan 1
  "2027-01-12": "Semifinals", // Jan 14-15
  "2027-01-19": "National Championship", // Jan 25
};

// Odds API team names for the 12-team field (selected Dec 6, 2026).
const CFP_FIELD = new Set([
  "Georgia Bulldogs", "Utah Utes", "Notre Dame Fighting Irish", "Wake Forest Demon Deacons",
  "Texas Longhorns", "Tennessee Volunteers", "Miami Hurricanes", "BYU Cougars",
  "Indiana Hoosiers", "Boise State Broncos", "Iowa Hawkeyes", "Texas Tech Red Raiders",
]);

type WeekLike = { opensAt: string } | null | undefined;

/** Round name ("First Round", ...) when this CFB week is a playoff week, else null. */
export function cfpRound(week: WeekLike): string | null {
  return week ? CFP_ROUNDS[week.opensAt.slice(0, 10)] ?? null : null;
}

/** True when both teams are in the playoff field. */
export function isCfpGame(g: { home_team?: string; away_team?: string }): boolean {
  return CFP_FIELD.has(g.home_team ?? "") && CFP_FIELD.has(g.away_team ?? "");
}

/** "Week 15" for regular weeks, "CFP First Round" etc. for playoff weeks. */
export function cfbWeekLabel(week: { week: number; opensAt: string }, short = false): string {
  const round = cfpRound(week);
  if (round) return short ? "CFP" : `CFP ${round}`;
  return `${short ? "Wk" : "Week"} ${displayWeek(week.week, "cfb")}`;
}
