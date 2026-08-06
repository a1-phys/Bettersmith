-- Habit tracking schema: habits + daily completion logs, scoped per user via RLS.

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  logged_date date not null,
  created_at timestamptz not null default now(),
  unique (habit_id, logged_date)
);

create index if not exists habits_user_id_idx on public.habits (user_id);
create index if not exists habit_logs_habit_id_idx on public.habit_logs (habit_id);
create index if not exists habit_logs_user_id_idx on public.habit_logs (user_id);

alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

create policy "habits are owned by user" on public.habits
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "habit_logs are owned by user" on public.habit_logs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

