import { Flame, Trophy, CalendarX, BarChart2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ConsistencyStats } from "@/features/statistics/types";

interface ConsistencyCardProps {
  data: ConsistencyStats;
  isLoading?: boolean;
}

interface MetricProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent?: "brand" | "success" | "warning" | "danger";
  sub?: string;
}

const ACCENT_CLASS: Record<NonNullable<MetricProps["accent"]>, string> = {
  brand: "text-brand",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

function Metric({ icon, label, value, accent = "brand", sub }: MetricProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-raised/50 px-4 py-4 text-center">
      <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl bg-surface-hover", ACCENT_CLASS[accent])}>
        {icon}
      </div>
      <span className={cn("tabular-mono text-2xl font-semibold", ACCENT_CLASS[accent])}>{value}</span>
      <span className="text-xs font-medium text-ink-secondary">{label}</span>
      {sub && <span className="text-[10px] text-ink-tertiary">{sub}</span>}
    </div>
  );
}

export function ConsistencyCard({ data, isLoading }: ConsistencyCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>الانتظام</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1,2,3,4].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-lg bg-surface-hover" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const frequencyLabel = data.studyFrequency > 0
    ? `${data.studyFrequency} أيام/أسبوع`
    : "لا يوجد سجل";

  return (
    <Card>
      <CardHeader>
        <CardTitle>الانتظام والثبات</CardTitle>
        <CardDescription>
          {data.totalStudyDays > 0
            ? `${data.totalStudyDays} يوم دراسة إجمالاً`
            : "لم تبدأ الدراسة بعد"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Metric
            icon={<Flame className="h-5 w-5" />}
            label="السلسلة الحالية"
            value={`${data.currentStreak}d`}
            accent={data.currentStreak >= 7 ? "success" : data.currentStreak >= 3 ? "warning" : "brand"}
            sub="أيام متتالية"
          />
          <Metric
            icon={<Trophy className="h-5 w-5" />}
            label="أطول سلسلة"
            value={`${data.longestStreak}d`}
            accent="success"
            sub="الرقم القياسي"
          />
          <Metric
            icon={<CalendarX className="h-5 w-5" />}
            label="أيام غائبة"
            value={data.missedDaysLast30}
            accent={data.missedDaysLast30 > 15 ? "danger" : data.missedDaysLast30 > 7 ? "warning" : "brand"}
            sub="في آخر ٣٠ يوم"
          />
          <Metric
            icon={<BarChart2 className="h-5 w-5" />}
            label="معدل الدراسة"
            value={data.studyFrequency > 0 ? `${data.studyFrequency}x` : "—"}
            accent="brand"
            sub={frequencyLabel}
          />
        </div>
      </CardContent>
    </Card>
  );
}
