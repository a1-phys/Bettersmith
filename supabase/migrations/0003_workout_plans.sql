-- Onboarding profile fields + generated workout/goal plans.

alter table public.profiles
  add column if not exists experience_level text,
  add column if not exists traits text,
  add column if not exists goal_365 text,
  add column if not exists onboarded boolean not null default false;

create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists workout_plans_user_id_idx on public.workout_plans (user_id);

alter table public.workout_plans enable row level security;

create policy "workout_plans are owned by user" on public.workout_plans
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
