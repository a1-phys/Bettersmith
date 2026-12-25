import Link from "next/link";
import { signup } from "@/app/actions/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/limits";
import { noticeText } from "@/lib/notices";

const CHECKBOX_LABEL =
  "flex items-start gap-2 text-xs text-stone-600 dark:text-stone-400";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-white dark:bg-stone-950 px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white"
          >
            Better<span className="text-amber-500">smith</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Sign up</h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Create an account to get started.
          </p>
        </div>

        {message && (
          <p className="rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
            {noticeText(message)}
          </p>
        )}
        {error && (
          <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {noticeText(error)}
          </p>
        )}

        <form
          action={signup}
          className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none"
        >
          <div>
            <label htmlFor="email" className="block text-sm text-stone-700 dark:text-stone-300">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-sm text-stone-700 dark:text-stone-300"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              className="mt-1 w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            />
            <p className="mt-1 text-xs text-stone-500">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          </div>
          <label className={CHECKBOX_LABEL}>
            <input type="checkbox" name="isAdult" required className="mt-0.5" />
            I am 18 or over.
          </label>
          <label className={CHECKBOX_LABEL}>
            <input
              type="checkbox"
              name="acceptsTerms"
              required
              className="mt-0.5"
            />
            <span>
              I accept the{" "}
              <Link href="/terms" className="underline">
                beta terms
              </Link>{" "}
              and have read the{" "}
              <Link href="/privacy" className="underline">
                privacy notice
              </Link>
              .
            </span>
          </label>
          <label className={CHECKBOX_LABEL}>
            <input
              type="checkbox"
              name="consentsToHealthData"
              required
              className="mt-0.5"
            />
            <span>
              I consent to Bettersmith storing the fitness, food and wellbeing
              information I enter, and sending it and my photos to Google&apos;s
              Gemini AI for feedback. I can withdraw by deleting my account.
            </span>
          </label>
          <button
            type="submit"
            className="w-full rounded-md bg-amber-500 px-3 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-amber-400"
          >
            Sign up
          </button>
        </form>

        <p className="text-center text-sm text-stone-600 dark:text-stone-400">
          Already have an account?{" "}
          <Link href="/login" className="text-stone-900 dark:text-white underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
