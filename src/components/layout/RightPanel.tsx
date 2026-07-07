"use client";

import { useEffect, useState } from "react";
import { Sparkles, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { storage } from "@/lib/services/storage";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { findCurrentLesson } from "@/features/roadmap/utils/progress";
import type { Lesson, Module, Stage, StudyGoal, StudySession } from "@/types/shared";

interface RightPanelProps {
  isOpen: boolean;
}

export function RightPanel({ isOpen }: RightPanelProps) {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [goal, setGoal] = useState<StudyGoal>({
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
  });
  const [current, setCurrent] = useState<{ stage: Stage; module: Module; lesson: Lesson } | null>(
    findCurrentLesson(defaultRoadmap)
  );

  useEffect(() => {
    let cancelled = false;
    async function loadMentorData() {
      const [storedSessions, storedGoal, roadmap] = await Promise.all([
        storage.getStudySessions(),
        storage.getGoals(),
        storage.getRoadmap(defaultRoadmap),
      ]);
      if (!cancelled) {
        setSessions(storedSessions);
        setGoal(storedGoal);
        setCurrent(findCurrentLesson(roadmap));
      }
    }
    loadMentorData();
    return () => {
      cancelled = true;
    };
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayMinutes = sessions
    .filter((session) => session.date === today)
    .reduce((total, session) => total + session.durationMinutes, 0);
  const targetMinutes = goal.targetStudyHours * 60;
  const goalProgress = targetMinutes > 0 ? Math.min(100, Math.round((todayMinutes / targetMinutes) * 100)) : 0;
  const recentCompleted = sessions.slice(-3).reverse();

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-l border-border bg-canvas transition-all duration-300 xl:flex",
        isOpen ? "w-72 px-5 py-5 opacity-100" : "w-0 overflow-hidden px-0 opacity-0"
      )}
    >
      <div className="flex items-center gap-2 text-ink-primary">
        <Sparkles className="h-4 w-4 text-brand" />
        <h2 className="font-display text-[13px] font-semibold">Mentor Panel</h2>
      </div>

      <div className="mt-4 rounded-lg border border-border bg-surface p-4">
        <p className="text-xs text-ink-secondary">التالي</p>
        <p className="mt-1 text-[13px] font-medium text-ink-primary">
          {current?.lesson.title ?? "ابدأ أول Lesson"}
        </p>
        <div className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-tertiary">
          <Clock className="h-3 w-3" />
          <span>
            {current?.lesson.estimatedMinutes ?? 0} min · {current?.lesson.difficulty ?? "medium"}
          </span>
        </div>
        <Button size="sm" className="mt-3 w-full">
          أكمل Lesson
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-tertiary">
          <span>هدف اليوم</span>
          <span className="tabular-mono text-ink-secondary">
            {Math.round(todayMinutes / 60)}h / {goal.targetStudyHours}h
          </span>
        </div>
        <Progress value={goalProgress} />
      </div>

      <div className="mt-6">
        <p className="text-[11px] font-medium uppercase tracking-wider text-ink-tertiary">
          آخر الجلسات
        </p>
        <ul className="mt-2 space-y-2">
          {recentCompleted.map((session) => (
            <li key={session.id} className="flex items-center gap-2 text-[12px] text-ink-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              {session.lessonTitle}
            </li>
          ))}
          {recentCompleted.length === 0 && (
            <li className="text-[12px] text-ink-secondary">ابدأ جلسة Study Timer لتظهر التوصيات.</li>
          )}
        </ul>
      </div>
    </aside>
  );
}
