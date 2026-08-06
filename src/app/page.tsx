import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white dark:bg-stone-950 px-4 text-center">
      <h1 className="text-4xl font-semibold tracking-tight text-stone-900 dark:text-white">
        Vantage AI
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
    </div>
  );
}
