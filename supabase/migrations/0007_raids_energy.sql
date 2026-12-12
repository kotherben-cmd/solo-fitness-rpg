-- Dungeon energy, lobbies with ready state, public matchmaking, live progress (Realtime).
alter table public.profiles add column if not exists energy int not null default 5, add column if not exists energy_at timestamptz not null default now();
alter table public.raid_parties add column if not exists status text not null default 'lobby', add column if not exists is_public boolean not null default false;
alter table public.raid_members add column if not exists ready boolean not null default false, add column if not exists progress int not null default 0;

create or replace function public.energy_now(p_uid uuid) returns int language sql stable security definer set search_path = public as
$$ select least(5, energy + floor(extract(epoch from (now() - energy_at)) / 7200)::int) from profiles where id = p_uid $$;
create or replace function public.dungeon_energy() returns int language sql stable security definer set search_path = public as
$$ select energy_now(auth.uid()) $$;

create or replace function public.create_party(p_gate text, p_rank text, p_public boolean) returns jsonb
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); pid uuid; c text := upper(substr(md5(random()::text), 1, 6));
begin
  if uid is null then raise exception 'not authenticated'; end if;
  insert into raid_parties (code, host, gate_id, gate_rank, is_public) values (c, uid, p_gate, p_rank, p_public) returning id into pid;
  insert into raid_members (party_id, user_id) values (pid, uid);
  return jsonb_build_object('id', pid, 'code', c, 'gate_id', p_gate);
end $$;

create or replace function public.match_party(p_rank text) returns jsonb
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); pr record;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select * into pr from raid_parties p where p.is_public and p.status = 'lobby' and p.gate_rank = p_rank and p.created_at > now() - interval '15 minutes'
    and (select count(*) from raid_members m where m.party_id = p.id) < 4
    and not exists (select 1 from raid_members m where m.party_id = p.id and m.user_id = uid)
    order by p.created_at limit 1;
  if pr.id is null then return create_party('rift:' || p_rank, p_rank, true); end if;
  insert into raid_members (party_id, user_id) values (pr.id, uid) on conflict do nothing;
  return jsonb_build_object('id', pr.id, 'code', pr.code, 'gate_id', pr.gate_id);
end $$;

create or replace function public.set_ready(p_party uuid, p_ready boolean) returns void
  language sql security definer set search_path = public as
$$ update raid_members set ready = p_ready where party_id = p_party and user_id = auth.uid() $$;

create or replace function public.start_party(p_party uuid) returns void
  language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from raid_parties where id = p_party and host = auth.uid() and status = 'lobby') then raise exception 'Nur der Gastgeber kann starten'; end if;
  if exists (select 1 from raid_members where party_id = p_party and user_id <> auth.uid() and not ready) then raise exception 'Nicht alle sind bereit'; end if;
  update raid_parties set status = 'running' where id = p_party;
end $$;

create or replace function public.report_progress(p_party uuid, p int) returns void
  language sql security definer set search_path = public as
$$ update raid_members set progress = least(100, greatest(coalesce(p, 0), progress)) where party_id = p_party and user_id = auth.uid() $$;

-- claim_dungeon with energy cost and party bonus only for running parties
create or replace function public.claim_dungeon(p_gate text, p_rank text, p_score numeric, p_party uuid, p_since timestamptz) returns jsonb
  language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); base int; size int := 1; gained int; item jsonb; sc numeric := least(greatest(coalesce(p_score, 0), 0), 100); cost int; en int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_since < now() - interval '26 hours' or p_since > now() then raise exception 'invalid day start'; end if;
  base := case p_rank when 'E' then 60 when 'D' then 120 when 'C' then 220 when 'B' then 380 when 'A' then 600 when 'S' then 1000 else null end;
  if base is null then raise exception 'invalid rank'; end if;
  cost := case p_rank when 'E' then 1 when 'D' then 1 when 'C' then 2 when 'B' then 2 when 'A' then 3 else 4 end;
  en := energy_now(uid);
  if en < cost then raise exception 'Nicht genug Energie (% benötigt, % vorhanden)', cost, en; end if;
  if exists (select 1 from dungeon_runs where user_id = uid and gate_id = p_gate and completed_at >= p_since) then raise exception 'Heute schon abgeschlossen'; end if;
  if p_party is not null and exists (select 1 from raid_members m join raid_parties p on p.id = m.party_id where m.party_id = p_party and m.user_id = uid and p.gate_id = p_gate and p.status = 'running') then
    select count(*) into size from raid_members where party_id = p_party;
    update raid_members set done = true, progress = 100 where party_id = p_party and user_id = uid;
  end if;
  update profiles set energy = en - cost, energy_at = now() where id = uid;
  gained := round(base * (1 + (size - 1) * 0.25) * (0.7 + sc / 333.0));
  insert into dungeon_runs (user_id, gate_id, gate_rank, avg_score, party_size) values (uid, p_gate, p_rank, sc, size);
  perform add_xp(uid, gained);
  item := roll_item(p_rank, size);
  insert into inventory (user_id, name, slot, rarity, bonuses) values (uid, item ->> 'name', item ->> 'slot', item ->> 'rarity', item -> 'bonuses');
  return item || jsonb_build_object('xp', gained, 'energy_cost', cost, 'party_size', size);
end $$;

revoke execute on function public.create_party(text, text, boolean), public.match_party(text), public.set_ready(uuid, boolean), public.start_party(uuid), public.report_progress(uuid, int), public.dungeon_energy() from public, anon;
grant execute on function public.create_party(text, text, boolean), public.match_party(text), public.set_ready(uuid, boolean), public.start_party(uuid), public.report_progress(uuid, int), public.dungeon_energy() to authenticated;
revoke execute on function public.energy_now(uuid), public.claim_dungeon(text, text, numeric, uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.claim_dungeon(text, text, numeric, uuid, timestamptz) to authenticated;
alter publication supabase_realtime add table public.raid_members, public.raid_parties;
