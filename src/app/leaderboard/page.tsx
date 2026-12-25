import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/app-header";
import { TrophyIcon } from "@/components/icons";
import { levelForXp } from "@/lib/xp";

const RANK_MEDALS: Record<number, string> = { 0: "🥇", 1: "🥈", 2: "🥉" };

type LeaderboardRow = {
  display_name: string;
  xp: number;
  is_current_user: boolean;
};

export default async function LeaderboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profiles } = await supabase.rpc("get_leaderboard");

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950">
      <AppHeader />

      <main className="mx-auto max-w-2xl px-6 py-10">
        <h1 className="mb-1 flex items-center gap-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
          <TrophyIcon className="h-6 w-6 text-amber-500" />
          Leaderboard
        </h1>
        <p className="mb-8 text-sm text-stone-500">
          Ranked by total XP across all activity.
        </p>

        {(!profiles || profiles.length === 0) && (
          <p className="rounded-xl border border-dashed border-stone-200 dark:border-stone-800 px-4 py-8 text-center text-sm text-stone-500">
            No one has earned XP yet. Log a habit or a set of push-ups to
            claim the top spot.
          </p>
        )}

        <ol className="space-y-2">
          {profiles?.map((profile: LeaderboardRow, index: number) => {
            const isCurrentUser = profile.is_current_user;
            return (
              <li
                key={index}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 shadow-sm transition-all dark:shadow-none ${
                  isCurrentUser
                    ? "border-amber-500/50 bg-amber-500/5"
                    : "border-stone-200 bg-white hover:border-stone-300 hover:shadow dark:border-stone-800 dark:bg-stone-900/30 dark:hover:border-stone-700"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-sm font-medium text-stone-500">
                    {RANK_MEDALS[index] ?? index + 1}
                  </span>
                  <span className="text-sm font-medium text-stone-900 dark:text-white">
                    {profile.display_name}
                    {isCurrentUser && (
                      <span className="ml-2 text-xs text-amber-500 dark:text-amber-400">
                        (you)
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-stone-500">
                  <span>Lvl {levelForXp(profile.xp)}</span>
                  <span className="font-semibold text-stone-900 dark:text-white">{profile.xp} XP</span>
                </div>
              </li>
            );
          })}
        </ol>
      </main>
    </div>
  );
}
