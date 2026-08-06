import type { ComponentType } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/app-header";
import { LevelUpToast } from "@/components/level-up-toast";
import {
  CheckCircleIcon,
  DumbbellIcon,
  FlameIcon,
  SproutIcon,
} from "@/components/icons";
import { createHabit, deleteHabit, logHabitToday } from "@/app/actions/habits";
import { logPushups } from "@/app/actions/pushups";
import { computeStreak, daysAgoDateOnly, todayDateOnly } from "@/lib/habits";
import { levelForXp, levelProgress, titleForLevel } from "@/lib/xp";
import { computeBadges } from "@/lib/badges";
import { relativeTime } from "@/lib/time";

const BADGE_STYLES: Record<string, string> = {
  "first-habit": "border-amber-500/30 bg-amber-500/10 text-amber-300",
  "streak-7": "border-amber-500/30 bg-amber-500/10 text-amber-300",
  "streak-30": "border-amber-500/30 bg-amber-500/10 text-amber-300",
  "pushups-100": "border-rose-500/30 bg-rose-500/10 text-rose-300",
  "pushups-1000": "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

const BADGE_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  "first-habit": SproutIcon,
  "streak-7": FlameIcon,
  "streak-30": FlameIcon,
  "pushups-100": DumbbellIcon,
  "pushups-1000": DumbbellIcon,
};

type ActivityItem = {
  id: string;
  label: string;
  createdAt: string;
  icon: ComponentType<{ className?: string }>;
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: onboardingProfile } = await supabase
    .from("profiles")
    .select("onboarded")
    .eq("id", user.id)
    .maybeSingle();

  if (onboardingProfile && !onboardingProfile.onboarded) {
    redirect("/onboarding");
  }

  const { data: habits } = await supabase
    .from("habits")
    .select("id, name")
    .order("created_at", { ascending: true });

  const habitIds = (habits ?? []).map((h) => h.id);
  const cutoff = daysAgoDateOnly(400);
  const habitNameById = new Map((habits ?? []).map((h) => [h.id, h.name]));

  const [{ data: logs }, { data: profile }, { data: pushups }, { data: recentLogs }] =
    await Promise.all([
      habitIds.length > 0
        ? supabase
            .from("habit_logs")
            .select("habit_id, logged_date")
            .in("habit_id", habitIds)
            .gte("logged_date", cutoff)
        : Promise.resolve({
            data: [] as { habit_id: string; logged_date: string }[],
          }),
      supabase
        .from("profiles")
        .select("xp, display_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase.from("pushup_logs").select("reps").eq("user_id", user.id),
      habitIds.length > 0
        ? supabase
            .from("habit_logs")
            .select("id, habit_id, created_at")
            .in("habit_id", habitIds)
            .order("created_at", { ascending: false })
            .limit(5)
        : Promise.resolve({
            data: [] as { id: string; habit_id: string; created_at: string }[],
          }),
    ]);

  const { data: recentPushups } = await supabase
    .from("pushup_logs")
    .select("id, reps, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const logsByHabit = new Map<string, string[]>();
  for (const log of logs ?? []) {
    const list = logsByHabit.get(log.habit_id) ?? [];
    list.push(log.logged_date);
    logsByHabit.set(log.habit_id, list);
  }

  const today = todayDateOnly();
  const xp = profile?.xp ?? 0;
  const level = levelForXp(xp);
  const title = titleForLevel(level);
  const progress = Math.round(levelProgress(xp) * 100);
  const totalPushups = (pushups ?? []).reduce((sum, p) => sum + p.reps, 0);
  const maxStreak = Math.max(
    0,
    ...(habits ?? []).map((h) => computeStreak(logsByHabit.get(h.id) ?? [])),
  );
  const badges = computeBadges({
    habitCount: habits?.length ?? 0,
    maxStreak,
    totalPushups,
  });

  const activity: ActivityItem[] = [
    ...(recentLogs ?? []).map((log) => ({
      id: `habit-${log.id}`,
      label: `Logged "${habitNameById.get(log.habit_id) ?? "a habit"}"`,
      createdAt: log.created_at,
      icon: CheckCircleIcon,
    })),
    ...(recentPushups ?? []).map((p) => ({
      id: `pushup-${p.id}`,
      label: `Logged ${p.reps} push-up${p.reps === 1 ? "" : "s"}`,
      createdAt: p.created_at,
      icon: DumbbellIcon,
    })),
  ]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <LevelUpToast level={level} title={title} />
      <AppHeader />

      <main className="mx-auto max-w-2xl px-6 py-10">
        <div className="mb-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/30 p-5 shadow-sm dark:shadow-none">
          <div className="mb-2.5 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-stone-900 dark:text-white">
              Level {level}{" "}
              <span className="font-normal text-stone-500">· {title}</span>
            </span>
            <span className="text-xs text-stone-500">{xp} XP</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-900">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          {badges.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {badges.map((badge) => {
                const Icon = BADGE_ICONS[badge.id];
                return (
                  <span
                    key={badge.id}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${
                      BADGE_STYLES[badge.id] ??
                      "border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300"
                    }`}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    {badge.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <h1 className="mb-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Habits</h1>
        <p className="mb-8 text-sm text-stone-500">
          Track daily streaks. Consistency compounds.
        </p>

        <form
          action={createHabit}
          className="mb-8 flex gap-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/30 p-3 shadow-sm dark:shadow-none"
        >
          <input
            name="name"
            required
            placeholder="Add a new habit — e.g. Morning run"
            className="flex-1 rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
          />
          <button
            type="submit"
            className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-amber-400"
          >
            Add
          </button>
        </form>

        {(!habits || habits.length === 0) && (
          <p className="rounded-xl border border-dashed border-stone-200 dark:border-stone-800 px-4 py-8 text-center text-sm text-stone-500">
            No habits yet. Add your first one above.
          </p>
        )}

        <ul className="space-y-3">
          {habits?.map((habit) => {
            const loggedDates = logsByHabit.get(habit.id) ?? [];
            const streak = computeStreak(loggedDates);
            const doneToday = loggedDates.includes(today);

            return (
              <li
                key={habit.id}
                className="flex items-center justify-between rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/30 px-4 py-3 shadow-sm transition-all hover:border-stone-300 hover:shadow dark:shadow-none dark:hover:border-stone-700"
              >
                <div>
                  <p className="text-sm font-medium text-stone-900 dark:text-white">
                    {habit.name}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-stone-500">
                    {streak > 0 ? (
                      <>
                        <FlameIcon className="h-3.5 w-3.5 text-amber-500" />
                        {streak} day{streak === 1 ? "" : "s"} streak
                      </>
                    ) : (
                      "No streak yet"
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <form action={logHabitToday.bind(null, habit.id)}>
                    <button
                      type="submit"
                      disabled={doneToday}
                      className="rounded-md border border-amber-500/40 px-3 py-1.5 text-xs font-medium text-amber-600 dark:text-amber-400 transition-colors hover:bg-amber-500/10 disabled:cursor-default disabled:border-emerald-500/30 disabled:bg-emerald-500/10 disabled:text-emerald-600 dark:disabled:text-emerald-400"
                    >
                      {doneToday ? "Done today" : "Mark done"}
                    </button>
                  </form>
                  <form action={deleteHabit.bind(null, habit.id)}>
                    <button
                      type="submit"
                      className="text-xs text-stone-400 dark:text-stone-600 transition-colors hover:text-red-400"
                      aria-label={`Delete ${habit.name}`}
                    >
                      Remove
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/30 p-4 shadow-sm dark:shadow-none">
          <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-stone-900 dark:text-white">
            <DumbbellIcon className="h-4 w-4 text-amber-500" />
            Quick log: push-ups
          </h2>
          <p className="mb-3 text-xs text-stone-500">
            {totalPushups} total · 1 XP per rep
          </p>
          <form action={logPushups} className="flex gap-2">
            <input
              name="reps"
              type="number"
              min={1}
              required
              placeholder="Reps"
              className="w-24 rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            />
            <button
              type="submit"
              className="rounded-md border border-stone-200 dark:border-stone-800 px-4 py-2 text-sm font-medium text-stone-900 dark:text-white transition-colors hover:bg-stone-100 dark:hover:bg-stone-900"
            >
              Log
            </button>
          </form>
        </div>

        {activity.length > 0 && (
          <div className="mt-10">
            <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
              Recent activity
            </h2>
            <ul className="space-y-2">
              {activity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-stone-100 dark:border-stone-900 bg-stone-100/40 dark:bg-stone-900/40 px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 text-stone-700 dark:text-stone-300">
                    <item.icon className="h-3.5 w-3.5 text-stone-500" />
                    {item.label}
                  </span>
                  <span className="text-stone-400 dark:text-stone-600">
                    {relativeTime(item.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
