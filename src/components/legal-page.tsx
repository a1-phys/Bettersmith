import type { ReactNode } from "react";
import Link from "next/link";
import { CONSENT_VERSION } from "@/lib/consent";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-white px-6 py-10 dark:bg-stone-950">
      <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        <Link href="/" className="text-xs text-stone-500 underline">
          Bettersmith
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-white">
          {title}
        </h1>
        <p className="text-xs text-stone-500">Last updated {CONSENT_VERSION}</p>
        {children}
      </div>
    </main>
  );
}

export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold text-stone-900 dark:text-white">
        {heading}
      </h2>
      {children}
    </section>
  );
}
