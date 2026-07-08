"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { HeatmapDay, HeatmapRange } from "@/features/statistics/types";

// ─── Intensity colours ────────────────────────────────────────────────────────
// Mirrors the brand violet palette without new Tailwind classes.
const LEVEL_STYLE: Record<number, string> = {
  0: "bg-surface-hover",
  1: "bg-brand/20",
  2: "bg-brand/40",
  3: "bg-brand/70",
  4: "bg-brand",
};

const ARABIC_MONTHS = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

const ARABIC_DAYS_SHORT = ["أح","إث","ثل","أر","خم","جم","سب"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Group a flat list of days into week columns (Sun=0 …). */
function groupIntoWeeks(days: HeatmapDay[]): HeatmapDay[][] {
  if (days.length === 0) return [];

  const weeks: HeatmapDay[][] = [];
  let week: HeatmapDay[] = [];

  // Pad the first week so day 0 lands on Sunday column
  const firstDay = days[0];
  if (!firstDay) return [];
  const firstDow = new Date(firstDay.date + "T00:00:00").getDay();
  for (let i = 0; i < firstDow; i++) week.push({ date: "", minutes: 0, level: 0 });

  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    while (week.length < 7) week.push({ date: "", minutes: 0, level: 0 });
    weeks.push(week);
  }
  return weeks;
}

/** Return short month labels positioned over the week index they first appear. */
function monthLabels(weeks: HeatmapDay[][]): { label: string; col: number }[] {
  const labels: { label: string; col: number }[] = [];
  let lastMonth = -1;
  weeks.forEach((week, col) => {
    const realDay = week.find((d) => d.date !== "");
    if (!realDay) return;
    const m = new Date(realDay.date + "T00:00:00").getMonth();
    if (m !== lastMonth) {
      const label = ARABIC_MONTHS[m] ?? "";
      labels.push({ label, col });
      lastMonth = m;
    }
  });
  return labels;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface StudyHeatmapProps {
  days: HeatmapDay[];
  range: HeatmapRange;
  onRangeChange: (r: HeatmapRange) => void;
  isLoading?: boolean;
}

const RANGES: { value: HeatmapRange; label: string }[] = [
  { value: 30, label: "٣٠ يوم" },
  { value: 90, label: "٩٠ يوم" },
  { value: 365, label: "سنة" },
];

export function StudyHeatmap({ days, range, onRangeChange, isLoading }: StudyHeatmapProps) {
  const [tooltip, setTooltip] = useState<{ text: string; x: number; y: number } | null>(null);
  const weeks = groupIntoWeeks(days);
  const mLabels = monthLabels(weeks);

  const totalMinutes = days.reduce((s, d) => s + d.minutes, 0);
  const studyDays = days.filter((d) => d.minutes > 0).length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <CardTitle>خريطة الدراسة</CardTitle>
            <CardDescription>
              {studyDays} يوم دراسة · {(totalMinutes / 60).toFixed(1)}h إجمالاً
            </CardDescription>
          </div>
          <div className="flex gap-1">
            {RANGES.map((r) => (
              <Button
                key={r.value}
                variant={range === r.value ? "default" : "ghost"}
                size="sm"
                onClick={() => onRangeChange(r.value)}
                className="text-xs h-7 px-3"
              >
                {r.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="h-28 animate-pulse rounded-lg bg-surface-hover" />
        ) : (
          <div className="overflow-x-auto">
            {/* Month labels — positioned by week column index */}
            <div className="relative mb-1 h-4" style={{ width: weeks.length * 14 + 24 }}>
              {mLabels.map(({ label, col }) => (
                <span
                  key={`${label}-${col}`}
                  className="absolute text-[10px] text-ink-tertiary"
                  style={{ left: 24 + col * 14 }}
                >
                  {label}
                </span>
              ))}
            </div>

            {/* Grid: day-of-week rows × week columns */}
            <div className="flex gap-1">
              {/* Day labels */}
              <div className="flex flex-col gap-0.5 pt-0.5 ml-1">
                {ARABIC_DAYS_SHORT.map((d, i) => (
                  <div
                    key={d}
                    className="flex h-[11px] items-center text-[9px] text-ink-tertiary"
                    style={{ visibility: i % 2 === 0 ? "visible" : "hidden" }}
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Cells */}
              <div className="flex gap-0.5" onMouseLeave={() => setTooltip(null)}>
                {weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-0.5">
                    {week.map((day, di) => (
                      <div
                        key={`${wi}-${di}`}
                        className={cn(
                          "h-[11px] w-[11px] rounded-[2px] transition-opacity",
                          day.date ? LEVEL_STYLE[day.level] : "invisible",
                          day.date && day.minutes > 0 && "cursor-pointer hover:opacity-80"
                        )}
                        onMouseEnter={(e) => {
                          if (!day.date) return;
                          const rect = (e.target as HTMLElement).getBoundingClientRect();
                          setTooltip({
                            text: day.minutes > 0
                              ? `${day.date}: ${(day.minutes / 60).toFixed(1)}h`
                              : `${day.date}: لا دراسة`,
                            x: rect.left,
                            y: rect.top,
                          });
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-3 flex items-center gap-2 justify-end">
              <span className="text-[10px] text-ink-tertiary">أقل</span>
              {[0, 1, 2, 3, 4].map((l) => (
                <div key={l} className={cn("h-[11px] w-[11px] rounded-[2px]", LEVEL_STYLE[l])} />
              ))}
              <span className="text-[10px] text-ink-tertiary">أكثر</span>
            </div>
          </div>
        )}

        {/* Fixed tooltip */}
        {tooltip && (
          <div
            className="pointer-events-none fixed z-50 rounded-md border border-border bg-surface-raised px-2 py-1 text-xs text-ink-primary shadow-panel"
            style={{ top: tooltip.y - 36, left: tooltip.x - 20 }}
          >
            {tooltip.text}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
