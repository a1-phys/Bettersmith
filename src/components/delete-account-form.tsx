"use client";

import { deleteAccount } from "@/app/actions/settings";

export function DeleteAccountForm() {
  return (
    <form
      action={deleteAccount}
      onSubmit={(e) => {
        if (
          !confirm(
            "Delete your account permanently? This removes all habits, logs, and XP. This cannot be undone.",
          )
        ) {
          e.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="rounded-md border border-red-900/50 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20"
      >
        Delete account
      </button>
    </form>
  );
}
