import Link from "next/link";
import { signup } from "@/app/actions/auth";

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
            Vantage <span className="text-amber-500">AI</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-stone-900 dark:text-white">Sign up</h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Create an account to get started.
          </p>
        </div>

        {message && (
          <p className="rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
            {message}
          </p>
        )}
        {error && (
          <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {error}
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
              minLength={6}
              className="mt-1 w-full rounded-md border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-900 px-3 py-2 text-stone-900 dark:text-white outline-none focus:border-amber-500/60"
            />
          </div>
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
