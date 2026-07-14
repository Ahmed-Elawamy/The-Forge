import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaTrend?: "up" | "down" | "flat";
  icon: LucideIcon;
  accent?: "brand" | "success" | "warning";
}

const ACCENT_DOT: Record<NonNullable<StatCardProps["accent"]>, string> = {
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
};

const TREND_ICON = { up: ArrowUpRight, down: ArrowDownRight, flat: Minus };
const TREND_COLOR = {
  up: "text-success",
  down: "text-danger",
  flat: "text-ink-tertiary",
};

/**
 * Stat cards read like a status line in an editor's diagnostics panel:
 * a colored status dot, a monospace value (so numbers line up like a
 * ledger), and a small trend delta. This is the dashboard's signature
 * visual motif — every number in the app that matters reads this way.
 */
export function StatCard({ label, value, delta, deltaTrend, icon: Icon, accent = "brand" }: StatCardProps) {
  const TrendIcon = deltaTrend ? TREND_ICON[deltaTrend] : null;

  return (
    <Card className="p-4" dir="auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn("h-1.5 w-1.5 rounded-full", ACCENT_DOT[accent])} />
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-tertiary">
            {label}
          </span>
        </div>
        <Icon className="h-3.5 w-3.5 text-ink-tertiary" strokeWidth={2} />
      </div>
      <div className="mt-2.5 flex items-baseline gap-2">
        <span className="tabular-mono text-2xl font-semibold text-ink-primary">{value}</span>
        {delta && TrendIcon && (
          <span className={cn("flex items-center gap-0.5 text-[11px] font-medium", TREND_COLOR[deltaTrend!])}>
            <TrendIcon className="h-3 w-3" />
            {delta}
          </span>
        )}
      </div>
    </Card>
  );
}
