-- Security hardening for 0.3.0-beta.1. See CHANGELOG.md for the reasoning.

-- 1. Profiles hold health-related free text, so only the owner may read them.
drop policy "profiles are readable by any signed-in user" on public.profiles;
create policy "profiles are readable by their owner" on public.profiles
  for select
  using (auth.uid() = id);

-- The leaderboard exposes a display name and XP, and nothing else.
create function public.get_leaderboard()
returns table (display_name text, xp integer, is_current_user boolean)
language sql
stable
security definer
set search_path = ''
as $$
  select p.display_name, p.xp, p.id = auth.uid()
  from public.profiles p
  order by p.xp desc
  limit 50;
$$;
revoke execute on function public.get_leaderboard() from public, anon;
grant execute on function public.get_leaderboard() to authenticated;

-- 2. Users may edit their own profile fields, but never xp or the consent record.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

drop policy "profiles are writable by their owner" on public.profiles;
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (
  display_name, experience_level, traits, goal_365, onboarded, daily_calorie_goal
) on public.profiles to authenticated;

-- 3. XP is awarded by the server only.
drop function public.increment_xp(integer);
create function public.award_xp(p_user_id uuid, p_delta integer)
returns void
language sql
set search_path = ''
as $$
  update public.profiles set xp = xp + p_delta where id = p_user_id;
$$;
revoke execute on function public.award_xp(uuid, integer) from public, anon, authenticated;
grant execute on function public.award_xp(uuid, integer) to service_role;

-- 4. Daily AI request limits, per user and across the whole app.
create table public.ai_requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index ai_requests_user_id_idx on public.ai_requests (user_id);
create index ai_requests_created_at_idx on public.ai_requests (created_at);
alter table public.ai_requests enable row level security;
revoke all on public.ai_requests from anon, authenticated;

-- Records one AI request and returns true, or returns false once a limit is hit.
create function public.claim_ai_request(
  p_user_id uuid,
  p_user_daily_limit integer,
  p_app_daily_limit integer
)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  -- Serialise callers so parallel requests cannot slip past the limit.
  perform pg_advisory_xact_lock(hashtext('public.ai_requests'));

  delete from public.ai_requests where created_at < now() - interval '1 day';

  if (select count(*) from public.ai_requests) >= p_app_daily_limit
    or (select count(*) from public.ai_requests where user_id = p_user_id)
      >= p_user_daily_limit
  then
    return false;
  end if;

  insert into public.ai_requests (user_id) values (p_user_id);
  return true;
end;
$$;
revoke execute on function public.claim_ai_request(uuid, integer, integer)
  from public, anon, authenticated;
grant execute on function public.claim_ai_request(uuid, integer, integer) to service_role;

-- 5. Habit logs must point at a habit the same user owns.
drop policy "habit_logs are owned by user" on public.habit_logs;
create policy "habit_logs are owned by user" on public.habit_logs
  for all
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.habits h
      where h.id = habit_id and h.user_id = auth.uid()
    )
  );

-- 6. Consent record, written once at sign-up from the form the user accepted.
alter table public.profiles
  add column consent_version text,
  add column consented_at timestamptz;

-- New accounts get a neutral name instead of the first half of their email.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, consent_version, consented_at)
  values (
    new.id,
    'Member ' || upper(left(gen_random_uuid()::text, 6)),
    new.raw_user_meta_data ->> 'consent_version',
    case when new.raw_user_meta_data ->> 'consent_version' is not null then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Same for existing accounts that never changed the email-derived default.
update public.profiles p
set display_name = 'Member ' || upper(left(gen_random_uuid()::text, 6))
from auth.users u
where u.id = p.id
  and (p.display_name is null or p.display_name = split_part(u.email, '@', 1));

-- 7. Size and range limits, enforced here because the API can be called directly.
-- Keep in step with src/lib/limits.ts.
update public.profiles
set
  display_name = left(display_name, 40),
  traits = left(traits, 1000),
  goal_365 = left(goal_365, 500),
  daily_calorie_goal = case
    when daily_calorie_goal between 1400 and 6000 then daily_calorie_goal
  end;

alter table public.profiles
  add constraint profiles_display_name_length check (char_length(display_name) between 1 and 40),
  add constraint profiles_experience_level_length check (char_length(experience_level) <= 20),
  add constraint profiles_traits_length check (char_length(traits) <= 1000),
  add constraint profiles_goal_365_length check (char_length(goal_365) <= 500),
  add constraint profiles_daily_calorie_goal_range check (daily_calorie_goal between 1400 and 6000);

-- "not valid" applies these to new rows without rejecting rows that already exist.
alter table public.habits
  add constraint habits_name_length check (char_length(name) between 1 and 100) not valid;
alter table public.exercise_logs
  add constraint exercise_logs_reps_max check (reps <= 1000) not valid;
alter table public.food_logs
  add constraint food_logs_dish_length check (char_length(dish) <= 200) not valid,
  add constraint food_logs_calories_range check (calories between 0 and 20000) not valid;
alter table public.workout_plans
  add constraint workout_plans_plan_size check (octet_length(plan::text) <= 50000) not valid;
