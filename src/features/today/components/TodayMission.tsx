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
      return "Frontend";
    case "algorithms":
      return "Algorithms";
    case "data-structures":
      return "Data Structures";
    case "problem-solving":
      return "Problem Solving";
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
    <div className="flex items-center gap-3 rounded-xl border border-border-subtle bg-surface-raised/70 px-3 py-3 transition-colors hover:bg-surface-hover">
      <button
        type="button"
        onClick={() => void onToggle(task)}
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
          task.isDone ? "border-success bg-success text-canvas" : "border-border text-transparent hover:border-brand"
        }`}
        aria-label={`Mark ${task.title} as complete`}
        aria-pressed={task.isDone}
      >
        {task.isDone ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3 opacity-0" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-tertiary">
          {trackLabel(task.track)}
        </div>
        <div className="truncate text-sm font-medium text-ink-primary">{task.title}</div>
      </div>

      <Button type="button" variant="ghost" size="sm" onClick={() => void onContinue(task)}>
        Continue
        <ChevronRight className="h-4 w-4" />
      </Button>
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
  const missionComplete = pendingTasks.length === 0;
  const isPreview = engine.previewTomorrow;

  const handleToggle = async (task: DailyTask) => {
    await engine.completeTask(task);
  };

  const handleContinue = async (task: DailyTask) => {
    if (!task.lessonId) return;
    await storage.saveLastLessonId(task.lessonId);
    router.push("/learning");
  };

  const handlePreviewTomorrow = async () => {
    await engine.togglePreviewTomorrow();
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink-primary">
          {isPreview ? "Tomorrow's Mission" : "Today's Mission"}
        </h1>
        <p className="text-sm text-ink-tertiary">
          {isPreview 
            ? "Preview of what you'll study tomorrow after completing today's tasks."
            : "Focus on your daily study items. The remaining lesson workflow stays in Learning."
          }
        </p>
      </section>

      {missionComplete && !isPreview ? (
        <section className="rounded-2xl border border-border-subtle bg-surface-raised/70 p-6">
          <div className="text-2xl font-semibold text-ink-primary">Today's Mission Completed</div>
          <p className="mt-2 text-sm text-ink-tertiary">Great work! See what's coming up tomorrow.</p>
          <div className="mt-5">
            <Button type="button" onClick={() => void handlePreviewTomorrow()}>
              Preview Tomorrow
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </section>
      ) : (
        <section className="space-y-3">
          {pendingTasks.map((task) => (
            <TaskRow key={task.id} task={task} onToggle={handleToggle} onContinue={handleContinue} />
          ))}
          {isPreview && (
            <div className="flex justify-center pt-4">
              <Button type="button" variant="ghost" onClick={() => void handlePreviewTomorrow()}>
                Back to Today
              </Button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
