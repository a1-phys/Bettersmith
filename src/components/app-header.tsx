import Link from "next/link";
import { SettingsIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";

const NAV_LINKS = [
  { href: "/dashboard", label: "Habits" },
  { href: "/coach", label: "Coach" },
  { href: "/workout", label: "Workout" },
  { href: "/outfit", label: "Outfit" },
  { href: "/food", label: "Food" },
  { href: "/nutrition", label: "Nutrition" },
  { href: "/posture", label: "Posture" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function AppHeader() {
  return (
    <header className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 px-6 py-4">
      <Link href="/dashboard" className="text-lg font-bold tracking-tight text-stone-900 dark:text-white">
        Better<span className="text-amber-500">smith</span>
      </Link>
      <nav className="flex items-center gap-5 text-sm">
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-stone-600 dark:text-stone-400 transition-colors hover:text-stone-900 dark:hover:text-white"
          >
            {link.label}
          </Link>
        ))}
        <ThemeToggle />
        <Link
          href="/settings"
          aria-label="Settings"
          className="text-stone-600 dark:text-stone-400 transition-colors hover:text-stone-900 dark:hover:text-white"
        >
          <SettingsIcon />
        </Link>
      </nav>
    </header>
  );
}
