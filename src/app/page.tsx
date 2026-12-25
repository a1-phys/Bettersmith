import Link from "next/link";
import { FlameIcon, DumbbellIcon, TrophyIcon, PostureIcon } from "@/components/icons";

const FEATURES = [
  { icon: FlameIcon, label: "Habits & streaks" },
  { icon: DumbbellIcon, label: "AI workout plans" },
  { icon: PostureIcon, label: "Posture checks" },
  { icon: TrophyIcon, label: "Leaderboard & XP" },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white dark:bg-stone-950 px-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-stone-900 dark:text-white">
        Bettersmith{" "}
        <span className="align-middle text-base font-medium text-amber-500">
          beta
        </span>
      </h1>
      <p className="max-w-sm text-stone-600 dark:text-stone-400">
        Track habits, level up, and get honest AI critique on your outfits,
        meals, and progress.
      </p>
      <div className="flex gap-3">
        <Link
          href="/login"
          className="rounded-md border border-stone-200 dark:border-stone-800 px-4 py-2 text-sm text-stone-900 dark:text-white transition-colors hover:border-stone-400 dark:hover:border-stone-600"
        >
          Log in
        </Link>
        <Link
          href="/signup"
          className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-amber-400"
        >
          Sign up
        </Link>
      </div>

      <div className="mt-6 flex gap-6">
        {FEATURES.map((f) => (
          <div key={f.label} className="flex flex-col items-center gap-1.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none">
              <f.icon className="h-4 w-4 text-amber-500" />
            </div>
            <span className="max-w-[80px] text-[11px] text-stone-500">
              {f.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
