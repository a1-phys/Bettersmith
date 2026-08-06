-- Generalize push-up quick-log into multi-exercise logging (push-ups, sit-ups, squats).

create table if not exists public.exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise text not null check (exercise in ('pushup', 'situp', 'squat')),
  reps integer not null check (reps > 0),
  created_at timestamptz not null default now()
);

create index if not exists exercise_logs_user_id_idx on public.exercise_logs (user_id);
create index if not exists exercise_logs_exercise_idx on public.exercise_logs (exercise);

alter table public.exercise_logs enable row level security;

create policy "exercise_logs are owned by user" on public.exercise_logs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Preserve existing push-up history from the old single-exercise table.
insert into public.exercise_logs (user_id, exercise, reps, created_at)
select user_id, 'pushup', reps, created_at from public.pushup_logs;
