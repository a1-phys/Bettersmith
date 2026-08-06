-- XP, profiles, and push-up quick-logs for the leaderboard.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  xp integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Leaderboard needs to read every profile; writes stay owner-only.
create policy "profiles are readable by any signed-in user" on public.profiles
  for select
  using (auth.uid() is not null);

create policy "profiles are writable by their owner" on public.profiles
  for insert
  with check (auth.uid() = id);

create policy "profiles are updatable by their owner" on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create a profile row (with a default display name) when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Atomic XP award, upserting a profile row if one doesn't exist yet.
-- security invoker: runs as the calling user, so RLS still applies.
create or replace function public.increment_xp(delta integer)
returns void
language sql
security invoker
as $$
  insert into public.profiles (id, xp)
  values (auth.uid(), delta)
  on conflict (id) do update set xp = public.profiles.xp + excluded.xp;
$$;

create table if not exists public.pushup_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  reps integer not null check (reps > 0),
  created_at timestamptz not null default now()
);

create index if not exists pushup_logs_user_id_idx on public.pushup_logs (user_id);

alter table public.pushup_logs enable row level security;

create policy "pushup_logs are owned by user" on public.pushup_logs
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
