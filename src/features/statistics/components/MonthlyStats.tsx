import { Clock, TrendingUp, TrendingDown, Calendar, Zap, Timer } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { MonthlyAnalytics } from "@/features/statistics/types";

const ARABIC_MONTHS = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

function minutesToHMS(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return `${d.getDate()} ${ARABIC_MONTHS[d.getMonth()]}`;
}

interface MonthlyStatsProps {
  data: MonthlyAnalytics;
  isLoading?: boolean;
}

interface StatRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}

function StatRow({ icon, label, value, sub }: StatRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-raised/50 px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-hover text-brand">
          {icon}
        </div>
        <span className="text-sm text-ink-secondary">{label}</span>
      </div>
      <div className="text-right">
        <span className="tabular-mono text-sm font-semibold text-ink-primary">{value}</span>
        {sub && <p className="text-[10px] text-ink-tertiary">{sub}</p>}
      </div>
    </div>
  );
}

export function MonthlyStats({ data, isLoading }: MonthlyStatsProps) {
  const now = new Date();
  const monthName = ARABIC_MONTHS[now.getMonth()];

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>إحصائيات الشهر</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-2">
          {[1,2,3,4,5,6].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-surface-hover" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (data.totalSessions === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>إحصائيات {monthName}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-2 py-10 text-center">
          <p className="text-sm font-medium text-ink-primary">لا توجد جلسات هذا الشهر بعد</p>
          <p className="text-xs text-ink-tertiary">ابدأ الدراسة لتُحسب الإحصائيات تلقائياً.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>إحصائيات {monthName}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <StatRow
          icon={<Clock className="h-4 w-4" />}
          label="إجمالي ساعات الدراسة"
          value={`${data.totalHours}h`}
        />
        <StatRow
          icon={<TrendingUp className="h-4 w-4" />}
          label="متوسط الساعات اليومي"
          value={`${data.avgDailyHours}h`}
        />
        <StatRow
          icon={<Zap className="h-4 w-4" />}
          label="أفضل يوم"
          value={data.bestDay ? `${data.bestDay.hours}h` : "—"}
          sub={data.bestDay ? formatDate(data.bestDay.date) : undefined}
        />
        <StatRow
          icon={<TrendingDown className="h-4 w-4" />}
          label="أضعف يوم دراسة"
          value={data.worstDay ? `${data.worstDay.hours}h` : "—"}
          sub={data.worstDay ? formatDate(data.worstDay.date) : undefined}
        />
        <StatRow
          icon={<Timer className="h-4 w-4" />}
          label="أطول جلسة"
          value={minutesToHMS(data.longestSession)}
        />
        <StatRow
          icon={<Timer className="h-4 w-4" />}
          label="أقصر جلسة"
          value={minutesToHMS(data.shortestSession)}
        />
        <StatRow
          icon={<Calendar className="h-4 w-4" />}
          label="عدد الجلسات"
          value={String(data.totalSessions)}
        />
      </CardContent>
    </Card>
  );
}
