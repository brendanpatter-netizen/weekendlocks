-- WeekendLocks migration: 2026-12-16
-- Safe to re-run. Games kicking off in January 2027 (NFL weeks 17-18, the
-- College Football Playoff quarterfinals/semis/title) belong to the 2026
-- season, but ensure_week_row / upsert_game_from_feed derived the season
-- from the kickoff's calendar year — so they'd have created stray
-- season=2027 week rows (and attached those games to them), which would hijack
-- the open-week lookup and hide the 2026 season in the picks grid.
-- Season is now the calendar year, minus one for Jan/Feb kickoffs.

create or replace function public.ensure_week_row(_league text, _week integer, _kick timestamp with time zone)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  insert into public.weeks (league, season, week_num, opens_at, closes_at)
  values (
    _league::league_t,
    (extract(year from _kick)::int - case when extract(month from _kick) <= 2 then 1 else 0 end),
    _week,
    date_trunc('day', _kick - interval '14 days') + interval '10 hours',
    date_trunc('day', _kick + interval '14 days') + interval '10 hours'
  )
  on conflict (league, season, week_num) do nothing;
end;
$function$;

create or replace function public.upsert_game_from_feed(
  _league text, _week integer, _kickoff_at timestamp with time zone,
  _home text, _away text, _external_id text default null
)
returns bigint
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  _id bigint;
  _ext text;
  _week_id bigint;
begin
  perform public.ensure_week_row(_league, _week, _kickoff_at);

  select w.id into _week_id
  from public.weeks w
  where w.league = _league::league_t
    and w.season = (extract(year from _kickoff_at)::int - case when extract(month from _kickoff_at) <= 2 then 1 else 0 end)
    and w.week_num = _week;

  _ext := coalesce(
    _external_id,
    'loc:' ||
    lower(regexp_replace(_league, '\s+', '-', 'g')) || ':' ||
    _week || ':' ||
    lower(regexp_replace(_home, '\s+', '-', 'g')) || '@' ||
    lower(regexp_replace(_away, '\s+', '-', 'g')) || ':' ||
    to_char(_kickoff_at, 'YYYYMMDDHH24MISS')
  );

  insert into public.games (external_id, week_id, kickoff_at, home, away, spread, status)
  values (_ext, _week_id, _kickoff_at, _home, _away, null, 'scheduled')
  on conflict (home, away, kickoff_at)
  do update set week_id = excluded.week_id
  returning id into _id;

  if _id is null then
    select id into _id
    from public.games
    where home = _home and away = _away and kickoff_at = _kickoff_at
    order by id desc
    limit 1;
  end if;

  return _id;
end;
$function$;

