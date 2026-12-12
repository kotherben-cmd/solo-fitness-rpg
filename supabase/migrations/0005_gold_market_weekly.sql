-- Gold, Nachtmarkt und Wochenmissionen (alles serverseitig).
alter table public.profiles add column if not exists gold int not null default 0;

-- XP bringt zusaetzlich Gold (halbe XP-Menge).
create or replace function public.add_xp(p_uid uuid, p_xp int) returns void
  language plpgsql security definer set search_path = public as $$
declare l int; x int; l0 int;
begin
  select level, xp into l, x from profiles where id = p_uid for update;
  l0 := l;
  x := x + p_xp;
  while x >= 100 + (l - 1) * 50 loop x := x - (100 + (l - 1) * 50); l := l + 1; end loop;
  update profiles set level = l, xp = x, stat_points = stat_points + 3 * (l - l0), gold = gold + greatest(p_xp, 0) / 2,
    rank = case when l >= 50 then 'S' when l >= 35 then 'A' when l >= 22 then 'B' when l >= 12 then 'C' when l >= 5 then 'D' else 'E' end
  where id = p_uid;
end $$;

create table if not exists public.weekly_claims (
  user_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null,
  mission text not null,
  primary key (user_id, week_start, mission)
);
alter table public.weekly_claims enable row level security;
drop policy if exists weekly_claims_select on public.weekly_claims;
create policy weekly_claims_select on public.weekly_claims for select using (user_id = auth.uid());
revoke insert, update, delete on public.weekly_claims from authenticated, anon;

create or replace function public.weekly_status() returns jsonb
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); ws timestamptz := date_trunc('week', now()); q int; d int; g int; c jsonb;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select count(*), count(distinct (completed_at at time zone 'utc')::date) into q, d from quest_logs where user_id = uid and completed_at >= ws;
  select count(*) into g from dungeon_runs where user_id = uid and completed_at >= ws;
  select coalesce(jsonb_agg(mission), '[]'::jsonb) into c from weekly_claims where user_id = uid and week_start = ws::date;
  return jsonb_build_object('quests', q, 'days', d, 'dungeons', g, 'claimed', c);
end $$;

create or replace function public.claim_weekly(p_mission text) returns jsonb
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); ws timestamptz := date_trunc('week', now()); s jsonb; v_have int; v_need int; v_xp int; v_gold int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  s := weekly_status();
  select t.need_n, t.xp_n, t.gold_n, case t.id when 'w_quests' then (s ->> 'quests')::int when 'w_days' then (s ->> 'days')::int else (s ->> 'dungeons')::int end
    into v_need, v_xp, v_gold, v_have
    from (values ('w_quests', 15, 200, 100), ('w_days', 5, 150, 80), ('w_dungeons', 3, 250, 120)) as t(id, need_n, xp_n, gold_n) where t.id = p_mission;
  if not found then raise exception 'unknown mission'; end if;
  if v_have < v_need then raise exception 'Mission noch nicht geschafft'; end if;
  begin
    insert into weekly_claims (user_id, week_start, mission) values (uid, ws::date, p_mission);
  exception when unique_violation then raise exception 'Schon abgeholt'; end;
  perform add_xp(uid, v_xp);
  update profiles set gold = gold + v_gold where id = uid;
  return jsonb_build_object('xp', v_xp, 'gold', v_gold);
end $$;

create or replace function public.buy_item(p_item text) returns jsonb
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); g int; lvl int; cost int; rk text; item jsonb;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select gold, level into g, lvl from profiles where id = uid for update;
  cost := case p_item when 'crate_e' then 60 when 'crate_d' then 200 when 'crate_c' then 520 when 'point' then 150 else null end;
  if cost is null then raise exception 'Unbekanntes Angebot'; end if;
  if p_item = 'crate_d' and lvl < 5 then raise exception 'Ab Level 5'; end if;
  if p_item = 'crate_c' and lvl < 12 then raise exception 'Ab Level 12'; end if;
  if g < cost then raise exception 'Nicht genug Gold'; end if;
  update profiles set gold = gold - cost where id = uid;
  if p_item = 'point' then
    update profiles set stat_points = stat_points + 1 where id = uid;
    return jsonb_build_object('point', true);
  end if;
  rk := case p_item when 'crate_e' then 'E' when 'crate_d' then 'D' else 'C' end;
  item := roll_item(rk, 1);
  insert into inventory (user_id, name, slot, rarity, bonuses) values (uid, item ->> 'name', item ->> 'slot', item ->> 'rarity', item -> 'bonuses');
  return item;
end $$;

revoke execute on function public.weekly_status(), public.claim_weekly(text), public.buy_item(text) from public, anon;
grant execute on function public.weekly_status(), public.claim_weekly(text), public.buy_item(text) to authenticated;
