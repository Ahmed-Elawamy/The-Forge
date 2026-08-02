"use client";

import { useDailyEngine } from "@/lib/hooks/useDailyEngine";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DailyTask } from "@/types/shared";

const TRACK_INFO = {
  "frontend": { label: "Frontend", color: "text-brand" },
  "algorithms": { label: "Algorithms", color: "text-purple-400" },
  "data-structures": { label: "Data Structures", color: "text-emerald-400" },
  "problem-solving": { label: "Problem Solving", color: "text-warning" },
};

export function TodayPlan() {
  const engine = useDailyEngine();
  
  if (!engine.hydrated || engine.todayTasks.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-sm font-semibold tracking-wide text-ink-secondary uppercase">
        Today's Plan
      </h2>
      <Card className="p-1 border-border-subtle bg-surface-raised overflow-hidden">
        <div className="flex flex-col divide-y divide-border-subtle/50">
          {engine.todayTasks.map((task) => (
             <TaskRow key={task.id} task={task} />
          ))}
        </div>
      </Card>
    </div>
  );
}

function TaskRow({ task }: { task: DailyTask }) {
  const info = TRACK_INFO[task.track as keyof typeof TRACK_INFO] || { label: task.track, color: "text-ink-primary" };
  const Icon = task.isDone ? CheckCircle2 : Circle;

  return (
    <div className={cn(
      "flex items-center justify-between p-4 transition-colors",
      task.isDone ? "opacity-50" : "hover:bg-surface-hover"
    )} dir="auto">
      <div className="flex items-center gap-4 min-w-0">
        <Icon className={cn("h-5 w-5 shrink-0", task.isDone ? "text-success" : "text-ink-tertiary")} strokeWidth={task.isDone ? 2 : 1.5} />
        <div className="flex flex-col gap-1 min-w-0">
          <span className={cn("text-[11px] font-bold uppercase tracking-wider", info.color)}>
            {info.label}
          </span>
          <span className={cn("text-[13px] font-medium truncate", task.isDone ? "text-ink-secondary line-through" : "text-ink-primary")}>
            {task.title}
          </span>
        </div>
      </div>
      {task.isDone && (
        <span className="shrink-0 text-[10px] font-medium text-success bg-success/10 px-2 py-0.5 rounded-full border border-success/20 ml-4">
          Completed
        </span>
      )}
    </div>
  );
}
