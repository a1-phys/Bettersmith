import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/app-header";
import { addSuggestedHabit, regeneratePlan } from "@/app/actions/workout";
import { noticeText } from "@/lib/notices";

type Plan = {
  motivation: string;
  suggestedHabits: { name: string; reason: string }[];
  starterRoutine: { title: string; exercises: { name: string; reps: string }[] };
  weeklyPlan: {
    day: string;
    focus: string;
    exercises: { name: string; sets: string; reps: string }[];
  }[];
};

export default async function WorkoutPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("onboarded")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.onboarded) {
    redirect("/onboarding");
  }

  const { data: latestPlan } = await supabase
    .from("workout_plans")
    .select("plan, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const plan = latestPlan?.plan as Plan | undefined;

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <AppHeader />
      <main className="mx-auto max-w-2xl px-6 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Your plan</h1>
            <p className="text-sm text-stone-500">
              Generated for your goals — regenerate anytime.
            </p>
          </div>
          <form action={regeneratePlan}>
            <button
              type="submit"
              className="rounded-md border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-900 shadow-sm transition-colors hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900/30 dark:text-white dark:shadow-none dark:hover:bg-stone-900"
            >
              {plan ? "Regenerate" : "Generate"}
            </button>
          </form>
        </div>

        {error && (
          <p className="mb-6 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {noticeText(error)}
          </p>
        )}

        {!plan && (
          <p className="rounded-xl border border-dashed border-stone-200 dark:border-stone-800 px-4 py-8 text-center text-sm text-stone-500">
            {process.env.GEMINI_API_KEY
              ? "No plan yet. Press Generate to make one."
              : "GEMINI_API_KEY isn't configured on the server yet."}
          </p>
        )}

        {plan && (
          <div className="space-y-8">
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-stone-800 shadow-sm dark:text-stone-200 dark:shadow-none">
              {plan.motivation}
            </p>

            <section>
              <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
                Suggested habits
              </h2>
              <ul className="space-y-2">
                {plan.suggestedHabits.map((habit) => (
                  <li
                    key={habit.name}
                    className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm transition-all hover:shadow dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none"
                  >
                    <div>
                      <p className="text-sm font-medium text-stone-900 dark:text-white">
                        {habit.name}
                      </p>
                      <p className="text-xs text-stone-500">{habit.reason}</p>
                    </div>
                    <form action={addSuggestedHabit.bind(null, habit.name)}>
                      <button
                        type="submit"
                        className="rounded-md border border-amber-500/40 px-3 py-1.5 text-xs font-medium text-amber-600 transition-colors hover:bg-amber-500/10 dark:text-amber-400"
                      >
                        Add
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
                {plan.starterRoutine.title}
              </h2>
              <ul className="space-y-2">
                {plan.starterRoutine.exercises.map((ex) => (
                  <li
                    key={ex.name}
                    className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50 px-3 py-2 text-sm dark:border-stone-900 dark:bg-stone-900/40"
                  >
                    <span className="text-stone-800 dark:text-stone-200">{ex.name}</span>
                    <span className="text-stone-500">{ex.reps}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
                Weekly plan
              </h2>
              <div className="space-y-3">
                {plan.weeklyPlan.map((day) => (
                  <div
                    key={day.day}
                    className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none"
                  >
                    <div className="mb-2 flex items-baseline justify-between">
                      <span className="text-sm font-semibold text-stone-900 dark:text-white">
                        {day.day}
                      </span>
                      <span className="text-xs text-stone-500">
                        {day.focus}
                      </span>
                    </div>
                    {day.exercises.length > 0 && (
                      <ul className="space-y-1">
                        {day.exercises.map((ex) => (
                          <li
                            key={ex.name}
                            className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400"
                          >
                            <span>{ex.name}</span>
                            <span>
                              {ex.sets} × {ex.reps}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
