-- Basis-Schema (Phase 0). Wird in Phase 1 erweitert.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  height_cm numeric,
  birth_year int,
  start_weight_kg numeric,
  level int not null default 1,
  xp int not null default 0,
  rank text not null default 'E',
  strength int not null default 10,
  endurance int not null default 10,
  agility int not null default 10,
  vitality int not null default 10,
  created_at timestamptz not null default now()
);

create table public.weight_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  weight_kg numeric not null,
  logged_at timestamptz not null default now()
);

create table public.quest_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  quest_type text not null,
  reps int,
  technique_score numeric,
  calories_kcal numeric,
  completed_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.weight_logs enable row level security;
alter table public.quest_logs enable row level security;

create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own weight" on public.weight_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own quests" on public.quest_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
