import Link from "next/link";
import { resetPassword } from "@/app/actions/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/limits";
import { noticeText } from "@/lib/notices";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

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
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
            Set a new password
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Choose a new password for your account.
          </p>
        </div>

        {error && (
          <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {noticeText(error)}
          </p>
        )}

        <form
          action={resetPassword}
          className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900/30 dark:shadow-none"
        >
          <div>
            <label htmlFor="password" className="block text-sm text-stone-700 dark:text-stone-300">
              New password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              className="mt-1 w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-md bg-amber-500 px-3 py-2 text-sm font-medium text-stone-950 transition-colors hover:bg-amber-400"
          >
            Update password
          </button>
        </form>
      </div>
    </div>
  );
}
