import Link from "next/link";
import { version } from "../../package.json";

export function BetaBanner() {
  return (
    <aside className="border-b border-amber-500/40 bg-amber-100 px-4 py-2 text-center text-xs text-stone-900 dark:bg-amber-950 dark:text-amber-100">
      <strong>Beta {version}.</strong> Unfinished and still in development. AI
      feedback can be wrong and isn&apos;t medical advice.{" "}
      <Link href="/terms" className="underline">
        Terms
      </Link>{" "}
      ·{" "}
      <Link href="/privacy" className="underline">
        Privacy
      </Link>
    </aside>
  );
}
