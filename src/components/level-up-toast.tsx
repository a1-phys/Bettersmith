"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "bettersmith-last-seen-level";

export function LevelUpToast({
  level,
  title,
}: {
  level: number;
  title: string;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const lastSeen = Number(localStorage.getItem(STORAGE_KEY) ?? level);
    localStorage.setItem(STORAGE_KEY, String(level));
    if (level <= lastSeen) return;

    const showTimer = setTimeout(() => setShow(true), 0);
    const hideTimer = setTimeout(() => setShow(false), 4000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [level]);

  if (!show) return null;

  return (
    <div className="toast-in fixed left-1/2 top-6 z-50 -translate-x-1/2 rounded-full border border-amber-500/40 bg-stone-100/95 dark:bg-stone-900/95 px-5 py-2.5 text-sm font-medium text-stone-900 dark:text-white shadow-lg shadow-amber-500/20 backdrop-blur">
      <span className="font-semibold text-amber-400">Level up!</span>{" "}
      You&apos;re now Level {level} — {title}
    </div>
  );
}
