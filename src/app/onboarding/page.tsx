import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { completeOnboarding, skipOnboarding } from "@/app/actions/workout";
import { MAX_GOAL, MAX_TRAITS } from "@/lib/limits";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-stone-950 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
            Tell us about yourself
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            A few questions so your coach and workout plan actually fit you.
          </p>
        </div>

        <form
          action={completeOnboarding}
          className="space-y-5 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none"
        >
          <div>
            <label className="mb-1 block text-sm text-stone-700 dark:text-stone-300">
              Experience level
            </label>
            <select
              name="experienceLevel"
              required
              defaultValue="beginner"
              className="w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm text-stone-700 dark:text-stone-300">
              Describe yourself
            </label>
            <textarea
              name="traits"
              maxLength={MAX_TRAITS}
              rows={3}
              placeholder="e.g. I'm introverted, I struggle with consistency, I have low energy in the mornings…"
              className="w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            />
            <p className="mt-1 text-xs text-stone-400 dark:text-stone-600">
              Sent to Google&apos;s Gemini AI to build your plan. Leave out medical
              conditions and anything you wouldn&apos;t want to share.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm text-stone-700 dark:text-stone-300">
              Where do you want to be in 365 days?
            </label>
            <textarea
              name="goal365"
              maxLength={MAX_GOAL}
              rows={2}
              placeholder="e.g. Run a 10k, build a consistent gym habit, feel more confident socially…"
              className="w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-amber-400"
          >
            Generate my plan
          </button>
        </form>

        <form action={skipOnboarding}>
          <button
            type="submit"
            className="w-full text-center text-xs text-stone-400 dark:text-stone-600 hover:text-stone-600 dark:hover:text-stone-400"
          >
            Skip for now
          </button>
        </form>
      </div>
    </div>
  );
}
