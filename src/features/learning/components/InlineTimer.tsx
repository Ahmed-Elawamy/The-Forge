"use client";

import { Play, Pause, Square } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { usePomodoroEngine } from "@/lib/hooks/usePomodoroEngine";
import type { Stage, Module, Lesson } from "@/types/shared";

const PHASE_LABEL = {
  focus: "جولة تركيز",
  "short-break": "استراحة قصيرة",
  "long-break": "استراحة طويلة",
};

interface InlineTimerProps {
  stage: Stage;
  module: Module;
  lesson: Lesson;
}

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function InlineTimer({ stage, module, lesson }: InlineTimerProps) {
  const engine = usePomodoroEngine();

  const isAttachedLesson = engine.currentLessonId === lesson.id;
  const canStartCurrentLesson = !engine.isRunning || isAttachedLesson;

  const handleStart = async () => {
    if (!canStartCurrentLesson) return;
    await engine.start({
      currentLessonId: lesson.id,
      currentLessonTitle: lesson.title,
      currentStageId: stage.id,
      currentStageTitle: stage.title,
      currentModuleId: module.id,
      currentModuleTitle: module.title,
      currentWorkflowStep: lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
    });
  };

  if (!engine.hydrated) {
    return null;
  }

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = engine.sessionLengthSeconds > 0
    ? 1 - engine.remainingSeconds / engine.sessionLengthSeconds
    : 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-[14px]">Study Timer</CardTitle>
            <CardDescription className="text-[11px] line-clamp-1">{lesson.title}</CardDescription>
          </div>
          <Badge variant={engine.phase === "focus" ? "brand" : "success"} className="text-[10px]">
            {PHASE_LABEL[engine.phase]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pb-5">
        <div className="relative h-32 w-32">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#1B1D22" strokeWidth="7" />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={engine.phase === "focus" ? "#6E56CF" : "#3DD68C"}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * progress}
              style={{ transition: "stroke-dashoffset 900ms linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-mono text-2xl font-semibold text-ink-primary">{formatSeconds(engine.remainingSeconds)}</span>
            <span className="text-[10px] text-ink-tertiary">{engine.completedPomodorosToday} جلسات اليوم</span>
          </div>
        </div>

        <div className="w-full rounded-lg border border-border-subtle bg-surface-raised/50 px-3 py-2 text-[11px] text-ink-secondary">
          {isAttachedLesson ? "هذا الدرس هو الدرس النشط الحالي." : engine.isRunning ? "Timer نشط على درس آخر." : "يمكن بدء هذا الدرس من هنا."}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={engine.isRunning ? "secondary" : "default"}
            size="sm"
            onClick={engine.isRunning ? engine.pause : engine.isPaused ? engine.resume : handleStart}
            className={cn("w-24")}
            disabled={!canStartCurrentLesson && !engine.isPaused}
          >
            {engine.isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                إيقاف
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {engine.isPaused && isAttachedLesson ? "استكمال" : "ابدأ"}
              </>
            )}
          </Button>
          <Button variant="ghost" size="icon" onClick={engine.stop} aria-label="إنهاء الجلسة">
            <Square className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
