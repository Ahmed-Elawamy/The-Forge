"use client";

import { Play, Pause, Square } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { usePomodoroEngine } from "@/lib/hooks/usePomodoroEngine";

const PHASE_LABEL = {
  focus: "جولة تركيز",
  "short-break": "استراحة قصيرة",
  "long-break": "استراحة طويلة",
};

function formatSeconds(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function PomodoroTimer() {
  const engine = usePomodoroEngine();

  const handleStart = async () => {
    if (!engine.currentLessonId) return;
    await engine.start({
      currentLessonId: engine.currentLessonId,
      currentLessonTitle: engine.currentLessonTitle,
      currentStageId: engine.currentStageId,
      currentStageTitle: engine.currentStageTitle,
      currentModuleId: engine.currentModuleId,
      currentModuleTitle: engine.currentModuleTitle,
      currentWorkflowStep: engine.currentWorkflowStep,
    });
  };

  if (!engine.hydrated) {
    return null;
  }

  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const progress = engine.sessionLengthSeconds > 0
    ? 1 - engine.remainingSeconds / engine.sessionLengthSeconds
    : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Study Timer</CardTitle>
            <CardDescription>{engine.currentLessonTitle ?? "اختر Lesson من الخطة"}</CardDescription>
          </div>
          <Badge variant={engine.phase === "focus" ? "brand" : "success"}>{PHASE_LABEL[engine.phase]}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-5 pb-6">
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
            <circle cx="80" cy="80" r={radius} fill="none" stroke="#1B1D22" strokeWidth="8" />
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={engine.phase === "focus" ? "#6E56CF" : "#3DD68C"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * progress}
              style={{ transition: "stroke-dashoffset 900ms linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-mono text-3xl font-semibold text-ink-primary">{formatSeconds(engine.remainingSeconds)}</span>
            <span className="text-[11px] text-ink-tertiary">{engine.completedPomodorosTotal} جلسات مكتملة</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={engine.isRunning ? "secondary" : "default"}
            size="sm"
            onClick={engine.isRunning ? engine.pause : engine.isPaused ? engine.resume : handleStart}
            className={cn("w-24")}
          >
            {engine.isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                إيقاف
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {engine.isPaused ? "استكمال" : "ابدأ"}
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
