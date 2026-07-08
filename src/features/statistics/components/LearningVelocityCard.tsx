import { Gauge, BookOpen, CheckCircle2, CalendarClock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { LearningVelocity } from "@/features/statistics/types";

interface LearningVelocityCardProps {
  data: LearningVelocity;
  isLoading?: boolean;
}

interface VelocityRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  description?: string;
}

function VelocityRow({ icon, label, value, description }: VelocityRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-raised/50 px-4 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-hover text-brand">
          {icon}
        </div>
        <div>
          <p className="text-sm text-ink-secondary">{label}</p>
          {description && <p className="text-[10px] text-ink-tertiary">{description}</p>}
        </div>
      </div>
      <span className="tabular-mono text-sm font-semibold text-ink-primary">{value}</span>
    </div>
  );
}

export function LearningVelocityCard({ data, isLoading }: LearningVelocityCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle>سرعة التعلم</CardTitle></CardHeader>
        <CardContent className="flex flex-col gap-3">
          {[1,2,3,4].map((i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-surface-hover" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const etaText =
    data.estimatedWeeksLeft === 0
      ? "مكتمل 🎉"
      : data.estimatedWeeksLeft === Infinity
      ? "غير محدد — ابدأ الدراسة"
      : data.estimatedWeeksLeft < 52
      ? `~${data.estimatedWeeksLeft} أسبوع`
      : `~${(data.estimatedWeeksLeft / 52).toFixed(1)} سنة`;

  const getExpectedCompletionDate = () => {
    if (data.estimatedWeeksLeft === 0 || data.estimatedWeeksLeft === Infinity) return "بالوتيرة الحالية";
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + data.estimatedWeeksLeft * 7);
    return `تاريخ الانتهاء المتوقع: ${targetDate.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric"
    })}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>سرعة التعلم</CardTitle>
        <CardDescription>مؤشرات مبنية على بيانات حقيقية من جلساتك</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {/* Completion progress */}
        <div className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-raised/50 px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-secondary">اكتمال الـ Roadmap</span>
            <span className="tabular-mono text-sm font-semibold text-ink-primary">
              {data.completionRate}%
            </span>
          </div>
          <Progress value={data.completionRate} />
        </div>

        <VelocityRow
          icon={<Gauge className="h-4 w-4" />}
          label="ساعات الدراسة أسبوعياً"
          description="متوسط آخر ٤ أسابيع"
          value={`${data.hoursPerWeek}h`}
        />
        <VelocityRow
          icon={<BookOpen className="h-4 w-4" />}
          label="دروس مكتملة أسبوعياً"
          description="منذ أول جلسة"
          value={`${data.lessonsPerWeek}`}
        />
        <VelocityRow
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="معدل الإنجاز"
          description="% الدروس المكتملة"
          value={`${data.completionRate}%`}
        />
        <VelocityRow
          icon={<CalendarClock className="h-4 w-4" />}
          label="الوقت المقدر للانتهاء"
          description={getExpectedCompletionDate()}
          value={etaText}
        />
      </CardContent>
    </Card>
  );
}
