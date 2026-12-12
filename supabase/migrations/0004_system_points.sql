-- Freie Statuspunkte: 3 pro Level-Up, vom Spieler selbst verteilbar.
alter table public.profiles add column if not exists stat_points int not null default 0;

create or replace function public.add_xp(p_uid uuid, p_xp int) returns void
  language plpgsql security definer set search_path = public as $$
declare l int; x int; l0 int;
begin
  select level, xp into l, x from profiles where id = p_uid for update;
  l0 := l;
  x := x + p_xp;
  while x >= 100 + (l - 1) * 50 loop x := x - (100 + (l - 1) * 50); l := l + 1; end loop;
  update profiles set level = l, xp = x, stat_points = stat_points + 3 * (l - l0),
    rank = case when l >= 50 then 'S' when l >= 35 then 'A' when l >= 22 then 'B' when l >= 12 then 'C' when l >= 5 then 'D' else 'E' end
  where id = p_uid;
end $$;

create or replace function public.spend_stat_point(p_stat text) returns void
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_stat not in ('strength', 'endurance', 'agility', 'vitality') then raise exception 'invalid stat'; end if;
  update profiles set stat_points = stat_points - 1 where id = uid and stat_points > 0;
  if not found then raise exception 'Keine freien Punkte'; end if;
  execute format('update profiles set %I = %I + 1 where id = $1', p_stat, p_stat) using uid;
end $$;

revoke execute on function public.spend_stat_point(text) from public, anon;
grant execute on function public.spend_stat_point(text) to authenticated;
