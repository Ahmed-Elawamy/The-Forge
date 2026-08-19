"use client";

import { ChevronRight, Circle, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/services/storage";
import { useDailyEngine } from "@/lib/hooks/useDailyEngine";
import type { DailyTask } from "@/types/shared";

function trackLabel(track: DailyTask["track"]) {
  switch (track) {
    case "frontend":
      return "Current Frontend";
    case "foundation":
      return "Current Foundation";
    case "problem-solving":
      return "Daily";
  }
}

function TaskRow({
  task,
  onToggle,
  onContinue,
}: {
  task: DailyTask;
  onToggle: (task: DailyTask) => void;
  onContinue: (task: DailyTask) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-surface-raised/70 px-4 py-4 transition-colors hover:bg-surface-hover">
      <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-tertiary">
        {trackLabel(task.track)}
      </div>
      <div className="text-sm font-medium text-ink-secondary mb-1">
        {task.track === "problem-solving" ? "Problem Solving" : task.stageTitle}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => void onToggle(task)}
          disabled={task.isDone}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
            task.isDone ? "border-success bg-success text-canvas" : "border-border text-transparent hover:border-brand"
          }`}
          aria-label={`Mark ${task.title} as complete`}
          aria-pressed={task.isDone}
        >
          {task.isDone ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3 opacity-0" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-ink-primary">{task.title}</div>
        </div>

        <Button type="button" variant="ghost" size="sm" onClick={() => void onContinue(task)}>
          Continue
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function TodayMission() {
  const engine = useDailyEngine();
  const router = useRouter();

  if (!engine.hydrated) {
    return null;
  }

  const pendingTasks = engine.todayTasks ?? [];
  const missionComplete = pendingTasks.length === 0 || pendingTasks.every((task) => task.isDone);

  const handleToggle = async (task: DailyTask) => {
    await engine.completeTask(task);
  };

  const handleContinue = async (task: DailyTask) => {
    if (!task.lessonId) return;
    await storage.saveLastLessonId(task.lessonId);
    router.push("/learning");
  };

  const handleContinueToTomorrow = async () => {
    await engine.continueToTomorrow();
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
          Today's Mission
        </h1>
        <p className="text-sm text-ink-tertiary">
          Focus on your assigned lessons for today. Progress still lives in the roadmap.
        </p>
      </section>

      {missionComplete ? (
        <section className="rounded-2xl border border-border-subtle bg-surface-raised/70 p-6">
          <div className="text-2xl font-semibold text-ink-primary">Today's Mission Completed</div>
          <p className="mt-2 text-sm text-ink-tertiary">Great work! Move the plan forward to tomorrow.</p>
          <div className="mt-5">
            <Button type="button" onClick={() => void handleContinueToTomorrow()} disabled={engine.isAdvancing}>
              Continue to Tomorrow
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </section>
      ) : (
        <section className="space-y-3">
          {pendingTasks.map((task) => (
            <TaskRow key={task.id} task={task} onToggle={handleToggle} onContinue={handleContinue} />
          ))}
        </section>
      )}
    </div>
  );
}
