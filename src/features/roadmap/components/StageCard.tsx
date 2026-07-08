import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { ModuleAccordion } from "@/features/roadmap/components/ModuleAccordion";
import type { LessonStatus, Stage, WorkflowStepType } from "@/types/shared";

export function StageCard({
  stage,
  index,
  onLessonStatusChange,
  onWorkflowStepComplete,
  onCompleteReview,
  onPostponeReview,
}: {
  stage: Stage;
  index: number;
  onLessonStatusChange: (lessonId: string, status: LessonStatus) => void;
  onWorkflowStepComplete: (lessonId: string, stepId: WorkflowStepType) => void;
  onCompleteReview: (lessonId: string) => void;
  onPostponeReview: (lessonId: string) => void;
}) {
  const totalLessons = stage.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  const completedLessons = stage.modules.reduce(
    (sum, m) => sum + m.lessons.filter((l) => l.status === "completed").length,
    0
  );
  const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <div className="relative pl-10">
      {/* Timeline rail */}
      <div className="absolute left-3 top-1 flex h-full flex-col items-center">
        <span className="tabular-mono flex h-6 w-6 items-center justify-center rounded-full border border-border bg-surface-raised text-[11px] font-semibold text-ink-secondary">
          {index + 1}
        </span>
        <span className="mt-1 w-px flex-1 bg-border" />
      </div>

      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0">
          <div>
            <CardTitle className="text-[15px]">{stage.title}</CardTitle>
            <CardDescription className="mt-1">{stage.description}</CardDescription>
          </div>
          <StatusBadge status={stage.status} />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-tertiary">
              <span>تقدم Stage</span>
              <span className="tabular-mono text-ink-secondary">
                {completedLessons}/{totalLessons} Lessons
              </span>
            </div>
            <Progress value={pct} />
          </div>
          <div className="flex flex-col gap-2">
            {stage.modules.map((module) => (
              <ModuleAccordion
                key={module.id}
                module={module}
                defaultOpen={stage.status === "in-progress"}
                onLessonStatusChange={onLessonStatusChange}
                onWorkflowStepComplete={onWorkflowStepComplete}
                onCompleteReview={onCompleteReview}
                onPostponeReview={onPostponeReview}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
