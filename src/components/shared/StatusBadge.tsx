import { Lock, Circle, CircleDot, CheckCircle2, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { LessonStatus } from "@/types/shared";

const STATUS_CONFIG: Record<
  LessonStatus,
  { label: string; variant: "locked" | "default" | "warning" | "success"; icon: typeof Lock }
> = {
  locked: { label: "Locked", variant: "locked", icon: Lock },
  unlocked: { label: "Unlocked", variant: "default", icon: Circle },
  "not-started": { label: "لم يبدأ", variant: "default", icon: Circle },
  "in-progress": { label: "قيد الدراسة", variant: "warning", icon: CircleDot },
  completed: { label: "مكتمل", variant: "success", icon: CheckCircle2 },
  "needs-review": { label: "مراجعة", variant: "warning", icon: RotateCcw },
};

export function StatusBadge({ status }: { status: LessonStatus }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  return (
    <Badge variant={config.variant}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
