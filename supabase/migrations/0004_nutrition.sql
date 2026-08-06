-- Daily calorie goal + persisted food scan history for the calorie tracker.

alter table public.profiles
  add column if not exists daily_calorie_goal integer;

create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  dish text not null,
  calories integer not null,
  protein_grams integer not null default 0,
  carbs_grams integer not null default 0,
  fat_grams integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists food_logs_user_id_idx on public.food_logs (user_id);
create index if not exists food_logs_created_at_idx on public.food_logs (created_at);

alter table public.food_logs enable row level security;

create policy "food_logs are owned by user" on public.food_logs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
