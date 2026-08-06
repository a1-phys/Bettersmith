"use client";

import { useRef, useState } from "react";

const CELL = 11;
const GAP = 3;

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function colorFor(count: number, maxCount: number): string {
  if (count === 0) return "fill-stone-100 dark:fill-stone-900";
  const ratio = count / maxCount;
  if (ratio > 0.75) return "fill-amber-500";
  if (ratio > 0.5) return "fill-amber-500/70";
  if (ratio > 0.25) return "fill-amber-500/40";
  return "fill-amber-500/25";
}

type Tooltip = { x: number; y: number; date: string; count: number };

export function StreakHeatmap({
  countsByDate,
  weeks = 16,
}: {
  countsByDate: Map<string, number>;
  weeks?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);

  const today = new Date();
  const totalDays = weeks * 7;
  const days: { date: string; count: number }[] = [];

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = toDateOnly(d);
    days.push({ date: key, count: countsByDate.get(key) ?? 0 });
  }

  const columns: { date: string; count: number }[][] = [];
  for (let c = 0; c < weeks; c++) {
    columns.push(days.slice(c * 7, c * 7 + 7));
  }

  const maxCount = Math.max(1, ...days.map((d) => d.count));
  const width = weeks * (CELL + GAP);
  const height = 7 * (CELL + GAP);

  function showTooltip(e: React.MouseEvent<SVGRectElement>, day: { date: string; count: number }) {
    const cellBox = e.currentTarget.getBoundingClientRect();
    const containerBox = containerRef.current?.getBoundingClientRect();
    if (!containerBox) return;
    setTooltip({
      x: cellBox.left + cellBox.width / 2 - containerBox.left,
      y: cellBox.top - containerBox.top,
      date: day.date,
      count: day.count,
    });
  }

  return (
    <div ref={containerRef} className="relative">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ maxHeight: 100 }}
      >
        {columns.map((col, ci) =>
          col.map((day, ri) => (
            <rect
              key={day.date}
              x={ci * (CELL + GAP)}
              y={ri * (CELL + GAP)}
              width={CELL}
              height={CELL}
              rx={2}
              className={`${colorFor(day.count, maxCount)} cursor-default`}
              onMouseEnter={(e) => showTooltip(e, day)}
              onMouseLeave={() => setTooltip(null)}
            />
          )),
        )}
      </svg>
      {tooltip && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-900 shadow-md dark:border-stone-700 dark:bg-stone-800 dark:text-white"
          style={{ left: tooltip.x, top: tooltip.y - 6 }}
        >
          {formatDate(tooltip.date)}: {tooltip.count} logged
        </div>
      )}
    </div>
  );
}
