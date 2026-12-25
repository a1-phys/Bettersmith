"use client";

import { useActionState } from "react";
import { updateNutritionGoal } from "@/app/actions/workout";
import { MAX_DAILY_CALORIES, MAX_GOAL, MIN_DAILY_CALORIES } from "@/lib/limits";

const INPUT =
  "rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60";

/** Shows the AI feedback in place, so health goals never end up in a URL or log. */
export function NutritionGoalForm({
  goal,
  dailyCalories,
}: {
  goal: string;
  dailyCalories: number | null;
}) {
  const [result, formAction, pending] = useActionState(updateNutritionGoal, {});

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label
          htmlFor="goal365"
          className="mb-1 block text-xs text-stone-600 dark:text-stone-400"
        >
          365-day goal
        </label>
        <textarea
          id="goal365"
          name="goal365"
          rows={2}
          maxLength={MAX_GOAL}
          defaultValue={goal}
          className={`w-full ${INPUT}`}
        />
      </div>
      <div>
        <label
          htmlFor="dailyCalorieGoal"
          className="mb-1 block text-xs text-stone-600 dark:text-stone-400"
        >
          Daily calorie goal
        </label>
        <input
          id="dailyCalorieGoal"
          name="dailyCalorieGoal"
          type="number"
          min={MIN_DAILY_CALORIES}
          max={MAX_DAILY_CALORIES}
          defaultValue={dailyCalories ?? ""}
          className={`w-32 ${INPUT}`}
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-amber-500/40 px-4 py-2 text-sm font-medium text-amber-600 transition-colors hover:bg-amber-500/10 disabled:opacity-50 dark:text-amber-400"
      >
        {pending ? "Saving…" : "Save & get feedback"}
      </button>
      {result.error && <p className="text-sm text-red-400">{result.error}</p>}
      {result.feedback && (
        <p className="text-sm text-stone-700 dark:text-stone-300">
          {result.feedback}
        </p>
      )}
    </form>
  );
}
