-- Calorie tracking: food entries and per-user nutrition preferences.
create table if not exists public.food_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kcal int not null check (kcal between 1 and 5000),
  label text,
  logged_at timestamptz not null default now()
);
alter table public.food_logs enable row level security;
create policy "own food" on public.food_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create table if not exists public.user_prefs (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  calorie_mode text not null default 'lose' check (calorie_mode in ('lose', 'maintain', 'gain')),
  activity numeric not null default 1.375 check (activity between 1.1 and 2.0),
  sex text not null default 'm' check (sex in ('m', 'f'))
);
alter table public.user_prefs enable row level security;
create policy "own prefs" on public.user_prefs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
