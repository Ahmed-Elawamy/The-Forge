import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { GoalProgress } from "@/features/dashboard/types";

interface GoalTrackerProps {
  goals: GoalProgress[];
}

export function GoalTracker({ goals }: GoalTrackerProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>الأهداف اليومية</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {goals.map((goal) => {
          const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
          return (
            <div key={goal.id}>
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="text-[13px] font-medium text-ink-primary">{goal.label}</span>
                <span className="tabular-mono text-[12px] text-ink-secondary">
                  {goal.current}
                  {goal.unit} / {goal.target}
                  {goal.unit}
                </span>
              </div>
              <Progress value={pct} />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
