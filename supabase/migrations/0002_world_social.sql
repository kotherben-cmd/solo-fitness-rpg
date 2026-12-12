-- Phase 3-5: Gewicht, Dungeons, Loot, Freunde, Raids, Datenschutz.

-- Öffentliche Sicht auf Spieler (ohne Körperdaten wie Größe oder Gewicht)
create or replace view public.public_profiles as
  select id, username, level, xp, rank, strength, endurance, agility, vitality from public.profiles;
grant select on public.public_profiles to authenticated;

create table public.dungeon_runs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  gate_id text not null,
  gate_rank text not null,
  avg_score numeric,
  party_size int not null default 1,
  completed_at timestamptz not null default now()
);

create table public.inventory (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  slot text not null,
  rarity text not null,
  bonuses jsonb not null default '{}'::jsonb,
  equipped boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.friendships (
  id bigint generated always as identity primary key,
  requester uuid not null references public.profiles(id) on delete cascade,
  addressee uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique (requester, addressee)
);

create table public.raid_parties (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  host uuid not null references public.profiles(id) on delete cascade,
  gate_id text not null,
  gate_rank text not null,
  created_at timestamptz not null default now()
);

create table public.raid_members (
  party_id uuid not null references public.raid_parties(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  done boolean not null default false,
  primary key (party_id, user_id)
);

alter table public.dungeon_runs enable row level security;
alter table public.inventory enable row level security;
alter table public.friendships enable row level security;
alter table public.raid_parties enable row level security;
alter table public.raid_members enable row level security;

create or replace function public.is_party_member(p uuid) returns boolean
  language sql security definer set search_path = public as
  $$ select exists (select 1 from raid_members where party_id = p and user_id = auth.uid()) $$;

create policy "own runs" on public.dungeon_runs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own items" on public.inventory for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "see own friendships" on public.friendships for select using (auth.uid() in (requester, addressee));
create policy "send request" on public.friendships for insert with check (auth.uid() = requester and status = 'pending');
create policy "accept request" on public.friendships for update using (auth.uid() = addressee) with check (auth.uid() = addressee);
create policy "remove friendship" on public.friendships for delete using (auth.uid() in (requester, addressee));
create policy "members see party" on public.raid_parties for select using (public.is_party_member(id) or host = auth.uid());
create policy "host creates party" on public.raid_parties for insert with check (auth.uid() = host);
create policy "members see members" on public.raid_members for select using (public.is_party_member(party_id));
create policy "update own member row" on public.raid_members for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "host joins own party" on public.raid_members for insert with check (auth.uid() = user_id and exists (select 1 from raid_parties p where p.id = party_id and p.host = auth.uid()));
create policy "leave party" on public.raid_members for delete using (auth.uid() = user_id);

-- Beitritt per Code (Party-Zeilen sind sonst nur für Mitglieder sichtbar)
create or replace function public.join_party(p_code text) returns uuid
  language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  select id into pid from raid_parties where code = upper(p_code);
  if pid is null then raise exception 'Party nicht gefunden'; end if;
  if (select count(*) from raid_members where party_id = pid) >= 4 then raise exception 'Party ist voll'; end if;
  insert into raid_members (party_id, user_id) values (pid, auth.uid()) on conflict do nothing;
  return pid;
end $$;

-- DSGVO: Konto und alle Daten löschen
create or replace function public.delete_my_account() returns void
  language sql security definer set search_path = public, auth as
  $$ delete from auth.users where id = auth.uid() $$;

grant select, insert, update, delete on public.dungeon_runs, public.inventory, public.friendships, public.raid_parties, public.raid_members to authenticated;
grant usage on all sequences in schema public to authenticated;
grant execute on function public.join_party(text), public.delete_my_account() to authenticated;
revoke execute on function public.join_party(text), public.delete_my_account() from anon, public;

-- Penalty Zone: einmal pro Tag Strafe bei komplett verpasstem Vortag
alter table public.profiles add column if not exists last_penalty_on date;
