import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/app-header";
import { DeleteAccountForm } from "@/components/delete-account-form";
import { NutritionGoalForm } from "@/components/nutrition-goal-form";
import { logout } from "@/app/actions/auth";
import {
  updateDisplayName,
  updateEmail,
  updatePassword,
} from "@/app/actions/settings";
import { MAX_DISPLAY_NAME, MIN_PASSWORD_LENGTH } from "@/lib/limits";
import { noticeText } from "@/lib/notices";

const CARD =
  "mb-6 rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none";
const INPUT =
  "w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-sm text-stone-900 dark:text-white outline-none focus:border-amber-500/60";
const SAVE_BUTTON =
  "rounded-md border border-amber-500/40 px-4 py-2 text-sm font-medium text-amber-600 transition-colors hover:bg-amber-500/10 dark:text-amber-400";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, goal_365, daily_calorie_goal")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <AppHeader />
      <main className="mx-auto max-w-lg px-6 py-10">
        <h1 className="mb-1 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Settings</h1>
        <p className="mb-8 text-sm text-stone-500">
          Manage your account.
        </p>

        {message && (
          <p className="mb-6 rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
            {noticeText(message)}
          </p>
        )}
        {error && (
          <p className="mb-6 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {noticeText(error)}
          </p>
        )}

        <section className={CARD}>
          <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">Username</h2>
          <form action={updateDisplayName} className="flex gap-2">
            <input
              name="displayName"
              maxLength={MAX_DISPLAY_NAME}
              defaultValue={profile?.display_name ?? ""}
              required
              className={`flex-1 ${INPUT}`}
            />
            <button type="submit" className={SAVE_BUTTON}>
              Save
            </button>
          </form>
          <p className="mt-2 text-xs text-stone-400 dark:text-stone-600">
            Every signed-in user can see this on the leaderboard, so don&apos;t use
            your real name.
          </p>
        </section>

        <section className={CARD}>
          <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
            Email address
          </h2>
          <form action={updateEmail} className="flex gap-2">
            <input
              name="email"
              type="email"
              defaultValue={user.email}
              required
              className={`flex-1 ${INPUT}`}
            />
            <button type="submit" className={SAVE_BUTTON}>
              Save
            </button>
          </form>
        </section>

        <section className={CARD}>
          <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">Password</h2>
          <form action={updatePassword} className="flex gap-2">
            <input
              name="password"
              type="password"
              placeholder={`New password (${MIN_PASSWORD_LENGTH}+ characters)`}
              required
              minLength={MIN_PASSWORD_LENGTH}
              className={`flex-1 ${INPUT}`}
            />
            <button type="submit" className={SAVE_BUTTON}>
              Save
            </button>
          </form>
        </section>

        <section className={CARD}>
          <h2 className="mb-3 text-sm font-semibold text-stone-900 dark:text-white">
            Fitness &amp; nutrition goal
          </h2>
          <NutritionGoalForm
            goal={profile?.goal_365 ?? ""}
            dailyCalories={profile?.daily_calorie_goal ?? null}
          />
        </section>

        <section className={CARD}>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-md border border-stone-200 dark:border-stone-800 px-4 py-2 text-sm font-medium text-stone-900 dark:text-white transition-colors hover:bg-stone-100 dark:hover:bg-stone-900"
            >
              Log out
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-red-500/30 bg-red-500/5 p-4">
          <h2 className="mb-1 text-sm font-semibold text-stone-900 dark:text-white">Danger zone</h2>
          <p className="mb-3 text-xs text-stone-500">
            Permanently delete your account and all associated data.
          </p>
          <DeleteAccountForm />
        </section>
      </main>
    </div>
  );
}
