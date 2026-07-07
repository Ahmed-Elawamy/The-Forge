"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, Square } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePomodoro } from "@/lib/hooks/usePomodoro";
import { cn } from "@/lib/utils";
import { storage } from "@/lib/services/storage";
import { findCurrentLesson } from "@/features/roadmap/utils/progress";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";

const PHASE_LABEL = {
  focus: "جلسة تركيز",
  "short-break": "استراحة قصيرة",
  "long-break": "استراحة طويلة",
};

export function PomodoroTimer() {
  const [currentLesson, setCurrentLesson] = useState(findCurrentLesson(defaultRoadmap));
  const sessionStartRef = useRef<Date | null>(null);

  const { phase, secondsLeft, progress, isRunning, completedFocusBlocks, start, pause, reset } =
    usePomodoro({
      onPhaseComplete: (completedPhase) => {
        if (completedPhase === "focus") saveSession("completed");
      },
    });

  useEffect(() => {
    let cancelled = false;
    storage.getRoadmap(defaultRoadmap).then((roadmap) => {
      if (!cancelled) setCurrentLesson(findCurrentLesson(roadmap));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function saveSession(status: "completed" | "stopped") {
    const startedAt = sessionStartRef.current;
    const endedAt = new Date();
    const durationMinutes = startedAt
      ? Math.max(1, Math.round((endedAt.getTime() - startedAt.getTime()) / 60000))
      : 25;

    if (!currentLesson) return;

    storage.saveStudySession({
      id: `session-${endedAt.getTime()}`,
      date: endedAt.toISOString().slice(0, 10),
      startTime: (startedAt ?? new Date(endedAt.getTime() - durationMinutes * 60000)).toISOString(),
      endTime: endedAt.toISOString(),
      durationMinutes,
      stageId: currentLesson.stage.id,
      stageTitle: currentLesson.stage.title,
      moduleId: currentLesson.module.id,
      moduleTitle: currentLesson.module.title,
      lessonId: currentLesson.lesson.id,
      lessonTitle: currentLesson.lesson.title,
      notes: currentLesson.lesson.notes,
      status,
    });
    sessionStartRef.current = null;
  }

  const handleStart = () => {
    if (!sessionStartRef.current) sessionStartRef.current = new Date();
    start();
  };

  const handleStop = () => {
    pause();
    saveSession("stopped");
    reset();
  };

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Study Timer</CardTitle>
            <CardDescription>{currentLesson?.lesson.title ?? "اختر Lesson من الخطة"}</CardDescription>
          </div>
          <Badge variant={phase === "focus" ? "brand" : "success"}>{PHASE_LABEL[phase]}</Badge>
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
              stroke={phase === "focus" ? "#6E56CF" : "#3DD68C"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 900ms linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-mono text-3xl font-semibold text-ink-primary">
              {minutes}:{seconds}
            </span>
            <span className="text-[11px] text-ink-tertiary">
              {completedFocusBlocks} جلسات مكتملة
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isRunning ? "secondary" : "default"}
            size="sm"
            onClick={isRunning ? pause : handleStart}
            className={cn("w-24")}
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                إيقاف مؤقت
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                {sessionStartRef.current ? "استكمال" : "ابدأ"}
              </>
            )}
          </Button>
          <Button variant="ghost" size="icon" onClick={handleStop} aria-label="إنهاء الجلسة">
            <Square className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
