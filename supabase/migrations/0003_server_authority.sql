-- Anti-Cheat: XP, Level, Quests, Dungeons und Loot werden nur noch vom Server vergeben.
create or replace function public.add_xp(p_uid uuid, p_xp int) returns void
  language plpgsql security definer set search_path = public as $$
declare l int; x int;
begin
  select level, xp into l, x from profiles where id = p_uid for update;
  x := x + p_xp;
  while x >= 100 + (l - 1) * 50 loop x := x - (100 + (l - 1) * 50); l := l + 1; end loop;
  update profiles set level = l, xp = x,
    rank = case when l >= 50 then 'S' when l >= 35 then 'A' when l >= 22 then 'B' when l >= 12 then 'C' when l >= 5 then 'D' else 'E' end
  where id = p_uid;
end $$;

create or replace function public.roll_item(p_rank text, p_party int) returns jsonb
  language plpgsql set search_path = public as $$
declare
  r int := array_position(array['E','D','C','B','A','S'], p_rank) - 1;
  w numeric[]; total numeric; x numeric; i int; rar text := 'common';
  rars text[] := array['common','uncommon','rare','epic','legendary'];
  slots text[] := array['weapon','armor','helmet','boots','ring'];
  keys text[] := array['strength','endurance','agility','vitality'];
  sl text; pref text; budget int; half int; b jsonb; k text; names text[]; nm text;
begin
  w := array[60 - r * 10, 28, 9 + r * 3, 2.5 + r * 2.2, 0.5 + r * 1.2 + (p_party - 1) * 0.6];
  select sum(v) into total from unnest(w) v;
  x := random() * total;
  for i in 1..5 loop
    x := x - w[i];
    if x <= 0 then rar := rars[i]; exit; end if;
  end loop;
  sl := slots[1 + floor(random() * 5)::int];
  pref := case sl when 'weapon' then 'strength' when 'armor' then 'vitality' when 'helmet' then 'vitality' when 'boots' then 'agility' else 'endurance' end;
  budget := (case rar when 'common' then 1 when 'uncommon' then 2 when 'rare' then 4 when 'epic' then 7 else 11 end) + r / 2;
  half := ceil(budget / 2.0)::int;
  b := jsonb_build_object(pref, half);
  budget := budget - half;
  while budget > 0 loop
    k := keys[1 + floor(random() * 4)::int];
    b := jsonb_set(b, array[k], to_jsonb(coalesce((b ->> k)::int, 0) + 1));
    budget := budget - 1;
  end loop;
  names := case sl
    when 'weapon' then array['Schattenklinge','Frostzahn','Donnerfaust','Glutspeer','Nachtsichel']
    when 'armor' then array['Aschenpanzer','Wolfsfell-Harnisch','Runenwams','Eisenhaut','Mondgewand']
    when 'helmet' then array['Falkenhelm','Schaedelreif','Dunkelkrone','Sturmhaube','Waechtermaske']
    when 'boots' then array['Windlaeufer','Staubtreter','Schattenschritt','Felsstampfer','Nebelsohlen']
    else array['Siegel der Glut','Band der Ausdauer','Ring des Waechters','Mondstein-Reif','Runenband'] end;
  nm := names[1 + floor(random() * 5)::int];
  return jsonb_build_object('name', nm, 'slot', sl, 'rarity', rar, 'bonuses', b);
end $$;

create or replace function public.complete_quest(p_quest text, p_amount numeric, p_score numeric, p_kcal numeric, p_since timestamptz) returns void
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); q record;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_since < now() - interval '26 hours' or p_since > now() then raise exception 'invalid day start'; end if;
  select t.target, t.xp, t.stat, t.gain into q
    from (values ('pushups', 10, 40, 'strength', 1), ('squats', 15, 40, 'agility', 1), ('situps', 15, 30, 'vitality', 1), ('run', 2, 60, 'endurance', 2), ('steps', 6000, 30, 'endurance', 1)) as t(id, target, xp, stat, gain)
    where t.id = p_quest;
  if not found then raise exception 'unknown quest'; end if;
  if p_amount < q.target then raise exception 'target not reached'; end if;
  if exists (select 1 from quest_logs where user_id = uid and quest_type = p_quest and completed_at >= p_since) then return; end if;
  insert into quest_logs (user_id, quest_type, reps, technique_score, calories_kcal)
    values (uid, p_quest, round(p_amount)::int, least(greatest(coalesce(p_score, 0), 0), 100), least(greatest(coalesce(p_kcal, 0), 0), 2000));
  perform add_xp(uid, q.xp);
  execute format('update profiles set %I = %I + $1 where id = $2', q.stat, q.stat) using q.gain, uid;
end $$;

create or replace function public.claim_dungeon(p_gate text, p_rank text, p_score numeric, p_party uuid, p_since timestamptz) returns jsonb
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); base int; size int := 1; gained int; item jsonb; sc numeric := least(greatest(coalesce(p_score, 0), 0), 100);
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_since < now() - interval '26 hours' or p_since > now() then raise exception 'invalid day start'; end if;
  base := case p_rank when 'E' then 60 when 'D' then 120 when 'C' then 220 when 'B' then 380 when 'A' then 600 when 'S' then 1000 else null end;
  if base is null then raise exception 'invalid rank'; end if;
  if exists (select 1 from dungeon_runs where user_id = uid and gate_id = p_gate and completed_at >= p_since) then raise exception 'Heute schon abgeschlossen'; end if;
  if p_party is not null and exists (select 1 from raid_members m join raid_parties p on p.id = m.party_id where m.party_id = p_party and m.user_id = uid and p.gate_id = p_gate) then
    select count(*) into size from raid_members where party_id = p_party;
    update raid_members set done = true where party_id = p_party and user_id = uid;
  end if;
  gained := round(base * (1 + (size - 1) * 0.25) * (0.7 + sc / 333.0));
  insert into dungeon_runs (user_id, gate_id, gate_rank, avg_score, party_size) values (uid, p_gate, p_rank, sc, size);
  perform add_xp(uid, gained);
  item := roll_item(p_rank, size);
  insert into inventory (user_id, name, slot, rarity, bonuses) values (uid, item ->> 'name', item ->> 'slot', item ->> 'rarity', item -> 'bonuses');
  return item || jsonb_build_object('xp', gained);
end $$;

-- Penalty Zone: einmal pro Tag, liefert den XP-Verlust
create or replace function public.daily_check(p_today_start timestamptz, p_today date) returns int
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); prof record; lost int := 0; cnt int;
begin
  if uid is null then return 0; end if;
  select * into prof from profiles where id = uid;
  if not found or prof.last_penalty_on = p_today then return 0; end if;
  if prof.created_at < p_today_start - interval '1 day' then
    select count(*) into cnt from quest_logs where user_id = uid and completed_at >= p_today_start - interval '1 day' and completed_at < p_today_start;
    if cnt = 0 then lost := floor(prof.xp * 0.2)::int; end if;
  end if;
  update profiles set xp = xp - lost, last_penalty_on = p_today where id = uid;
  return lost;
end $$;

revoke execute on function public.add_xp(uuid, int), public.roll_item(text, int) from public, anon, authenticated;
revoke execute on function public.complete_quest(text, numeric, numeric, numeric, timestamptz), public.claim_dungeon(text, text, numeric, uuid, timestamptz), public.daily_check(timestamptz, date) from public, anon;
grant execute on function public.complete_quest(text, numeric, numeric, numeric, timestamptz), public.claim_dungeon(text, text, numeric, uuid, timestamptz), public.daily_check(timestamptz, date) to authenticated;

-- Clients duerfen Spielwerte nicht mehr direkt schreiben
revoke insert, update, delete on public.profiles from authenticated;
grant insert (id, username, height_cm, birth_year, start_weight_kg) on public.profiles to authenticated;
revoke insert, update, delete on public.quest_logs, public.dungeon_runs, public.inventory from authenticated;
grant update (equipped) on public.inventory to authenticated;
revoke update on public.raid_members from authenticated;
