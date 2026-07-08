"use client";

import { useRef, useState } from "react";
import { Play, Pause, Square } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePomodoro } from "@/lib/hooks/usePomodoro";
import { storage } from "@/lib/services/storage";
import { cn } from "@/lib/utils";
import type { Stage, Module, Lesson } from "@/types/shared";

const PHASE_LABEL = {
  focus: "جلسة تركيز",
  "short-break": "استراحة قصيرة",
  "long-break": "استراحة طويلة",
};

interface InlineTimerProps {
  stage: Stage;
  module: Module;
  lesson: Lesson;
  /** Called each time a focus block completes, so parent can refresh actual hours */
  onSessionSaved?: () => void;
}

/**
 * A compact Pomodoro timer that is pinned to a specific lesson.
 * Reuses usePomodoro + storage.saveStudySession — no new logic.
 */
export function InlineTimer({ stage, module, lesson, onSessionSaved }: InlineTimerProps) {
  const sessionStartRef = useRef<Date | null>(null);

  const { phase, secondsLeft, progress, isRunning, completedFocusBlocks, start, pause, reset } =
    usePomodoro({
      onPhaseComplete: (completedPhase) => {
        if (completedPhase === "focus") saveSession("completed");
      },
    });

  function saveSession(status: "completed" | "stopped") {
    const startedAt = sessionStartRef.current;
    const endedAt = new Date();
    const durationMinutes = startedAt
      ? Math.max(1, Math.round((endedAt.getTime() - startedAt.getTime()) / 60000))
      : 25;

    storage.saveStudySession({
      id: `session-${endedAt.getTime()}`,
      date: endedAt.toISOString().slice(0, 10),
      startTime: (startedAt ?? new Date(endedAt.getTime() - durationMinutes * 60000)).toISOString(),
      endTime: endedAt.toISOString(),
      durationMinutes,
      stageId: stage.id,
      stageTitle: stage.title,
      moduleId: module.id,
      moduleTitle: module.title,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      notes: lesson.notes,
      status,
    });
    sessionStartRef.current = null;
    onSessionSaved?.();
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

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);
  const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-[14px]">Study Timer</CardTitle>
            <CardDescription className="text-[11px] line-clamp-1">{lesson.title}</CardDescription>
          </div>
          <Badge variant={phase === "focus" ? "brand" : "success"} className="text-[10px]">
            {PHASE_LABEL[phase]}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 pb-5">
        <div className="relative h-32 w-32">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle cx="64" cy="64" r={radius} fill="none" stroke="#1B1D22" strokeWidth="7" />
            <circle
              cx="64" cy="64" r={radius} fill="none"
              stroke={phase === "focus" ? "#6E56CF" : "#3DD68C"}
              strokeWidth="7" strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 900ms linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-mono text-2xl font-semibold text-ink-primary">{minutes}:{seconds}</span>
            <span className="text-[10px] text-ink-tertiary">{completedFocusBlocks} جلسات</span>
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
              <><Pause className="h-3.5 w-3.5" /> إيقاف</>
            ) : (
              <><Play className="h-3.5 w-3.5" /> {sessionStartRef.current ? "استكمال" : "ابدأ"}</>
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
