import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/app-header";
import { daysBefore, startOfDay, toDateOnly, todayDateOnly } from "@/lib/habits";

export default async function NutritionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("daily_calorie_goal")
    .eq("id", user.id)
    .maybeSingle();

  const goal = profile?.daily_calorie_goal ?? null;
  const today = todayDateOnly();

  const { data: logs } = await supabase
    .from("food_logs")
    .select("dish, calories, created_at")
    .eq("user_id", user.id)
    .gte("created_at", startOfDay(daysBefore(today, 13)))
    .order("created_at", { ascending: false });

  const caloriesByDay = new Map<string, number>();
  const days: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = daysBefore(today, i);
    days.push(day);
    caloriesByDay.set(day, 0);
  }
  for (const log of logs ?? []) {
    const day = toDateOnly(new Date(log.created_at));
    if (caloriesByDay.has(day)) {
      caloriesByDay.set(day, (caloriesByDay.get(day) ?? 0) + log.calories);
    }
  }

  const maxValue = Math.max(goal ?? 0, ...caloriesByDay.values(), 1);

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <AppHeader />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
              Nutrition
            </h1>
            <p className="text-sm text-stone-500">
              {goal
                ? `Daily goal: ${goal} kcal`
                : "No calorie goal set yet — add one in Settings."}
            </p>
          </div>
          <Link
            href="/settings"
            className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-900 shadow-sm transition-colors hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900/30 dark:text-white dark:shadow-none dark:hover:bg-stone-900"
          >
            Edit goal
          </Link>
        </div>

        <div className="mb-8 rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none">
          <svg viewBox="0 0 336 140" className="w-full">
            {goal && (
              <line
                x1={0}
                x2={336}
                y1={130 - (goal / maxValue) * 120}
                y2={130 - (goal / maxValue) * 120}
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="4 3"
                className="text-amber-500"
              />
            )}
            {days.map((day, i) => {
              const value = caloriesByDay.get(day) ?? 0;
              const barHeight = (value / maxValue) * 120;
              const barWidth = 336 / days.length - 4;
              const x = i * (336 / days.length) + 2;
              const overGoal = goal !== null && value > goal;
              return (
                <rect
                  key={day}
                  x={x}
                  y={130 - barHeight}
                  width={barWidth}
                  height={barHeight}
                  rx={2}
                  className={
                    value === 0
                      ? "fill-stone-200 dark:fill-stone-800"
                      : overGoal
                        ? "fill-red-400/70"
                        : "fill-amber-500"
                  }
                >
                  <title>
                    {day}: {value} kcal
                  </title>
                </rect>
              );
            })}
          </svg>
          <div className="mt-1 flex justify-between text-[10px] text-stone-500">
            <span>{days[0]}</span>
            <span>{days[days.length - 1]}</span>
          </div>
        </div>

        <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
          Recent scans
        </h2>
        {(!logs || logs.length === 0) && (
          <p className="rounded-xl border border-dashed border-stone-200 dark:border-stone-800 px-4 py-8 text-center text-sm text-stone-500">
            No meals logged yet — scan one from the Food page.
          </p>
        )}
        <ul className="space-y-2">
          {logs?.slice(0, 10).map((log, i) => (
            <li
              key={i}
              className="flex items-center justify-between rounded-lg border border-stone-100 dark:border-stone-900 bg-stone-50 dark:bg-stone-900/40 px-3 py-2 text-sm"
            >
              <span className="text-stone-700 dark:text-stone-300">
                {log.dish}
              </span>
              <span className="text-stone-500">{log.calories} kcal</span>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
