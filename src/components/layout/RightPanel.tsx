"use client";

import { useEffect, useState } from "react";
import { Sparkles, Clock, RotateCcw, Lock } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { storage } from "@/lib/services/storage";
import { getCompletedStudySessions, toLocalDateKey } from "@/lib/services/studySessionMetrics";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { getMentorInsight, recalculateRoadmap } from "@/features/roadmap/utils/roadmapEngine";
import { useStorageRevision } from "@/lib/hooks/useStorageRevision";
import { usePomodoroEngine } from "@/lib/hooks/usePomodoroEngine";
import type { Lesson, Stage, StudyGoal, StudySession, WorkflowStep } from "@/types/shared";

interface RightPanelProps {
  isOpen: boolean;
}

interface MentorInsightData {
  currentLesson: Lesson | null;
  currentStage: Stage | null;
  currentTrack: string | null;
  nextLesson: Lesson | null;
  needingReview: Lesson[];
  suggestedProblem: Lesson | null;
  estimatedCompletionDate: string;
  currentLessonTasks: WorkflowStep[];
  mentorMessages: {
    whatToStudy: string;
    why: string;
    whatCanWait: string;
    blocking: string;
    nextLesson: string;
  };
}

function cleanLessonTitle(title: string) {
  return title.replace(/\s*\(Target:\s*\d+\s+problems\)\s*$/, "");
}

export function RightPanel({ isOpen }: RightPanelProps) {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [goal, setGoal] = useState<StudyGoal>({
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
  });
  const dataRevision = useStorageRevision(["study-sessions", "roadmap", "goals"]);
  const engine = usePomodoroEngine();
  
  const [insight, setInsight] = useState<MentorInsightData>({
    currentLesson: null,
    currentStage: null,
    currentTrack: null,
    nextLesson: null,
    needingReview: [],
    suggestedProblem: null,
    estimatedCompletionDate: "غير محدد",
    currentLessonTasks: [],
    mentorMessages: {
      whatToStudy: "Nothing currently pending.",
      why: "Your mentor will always point to the next best step.",
      whatCanWait: "Later: Advanced Production Projects",
      blocking: "",
      nextLesson: "Graduation!",
    },
  });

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
        
        const calculatedRoadmap = recalculateRoadmap(roadmap, storedSessions);
        const mentorInsight = getMentorInsight(calculatedRoadmap, storedSessions);
        setInsight(mentorInsight as unknown as MentorInsightData);
      }
    }
    loadMentorData();
    return () => {
      cancelled = true;
    };
  }, [dataRevision]);

  const today = toLocalDateKey(new Date());
  const todayMinutes = getCompletedStudySessions(sessions)
    .filter((session) => session.date === today)
    .reduce((total, session) => total + session.durationMinutes, 0);
  const targetMinutes = goal.targetStudyHours * 60;
  const goalProgress = targetMinutes > 0 ? Math.min(100, Math.round((todayMinutes / targetMinutes) * 100)) : 0;

  const currentLessonStepsCompleted = insight.currentLesson?.workflow?.filter(w => w.status === "completed").length || 0;
  const currentLessonStepsTotal = insight.currentLesson?.workflow?.length || 0;
  const engineStepLabel = engine.currentWorkflowStep ?? "Study";

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-l border-border bg-canvas transition-all duration-300 xl:flex overflow-y-auto max-h-screen custom-scrollbar",
        isOpen ? "w-72 px-5 py-5 opacity-100 animate-fade-in" : "w-0 overflow-hidden px-0 opacity-0"
      )}
    >
      <div className="flex items-center gap-2 text-ink-primary" dir="auto">
        <Sparkles className="h-4 w-4 text-brand" />
        <h2 className="font-display text-[13px] font-semibold">Mentor Panel</h2>
      </div>

      {engine.hydrated && (
        <div className="mt-4 rounded-lg border border-brand/20 bg-brand/5 p-4" dir="auto">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-brand">Active Focus</p>
              <p className="mt-1 truncate text-[13px] font-semibold text-ink-primary">
                {engine.currentLessonTitle ?? "No active lesson"}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-tertiary">{engine.currentStageTitle ?? "No stage"}</p>
            </div>
            <div className="text-right">
              <p className="tabular-mono text-lg font-semibold text-ink-primary">
                {Math.floor(engine.remainingSeconds / 60).toString().padStart(2, "0")}:{(engine.remainingSeconds % 60).toString().padStart(2, "0")}
              </p>
              <p className="text-[10px] text-ink-tertiary">{engine.isRunning ? "Running" : engine.isPaused ? "Paused" : "Stopped"}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-ink-secondary">
            <span>Workflow step</span>
            <span className="font-medium text-ink-primary">{engineStepLabel}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-ink-secondary">
            <span>Pomodoros today</span>
            <span className="font-medium text-ink-primary">{engine.completedPomodorosToday}</span>
          </div>
        </div>
      )}

      {/* Goal Tracker */}
      <div className="mt-4" dir="auto">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-tertiary">
          <span>هدف اليوم</span>
          <span className="tabular-mono text-ink-secondary">
            {Math.round(todayMinutes / 60)}h / {goal.targetStudyHours}h
          </span>
        </div>
        <Progress value={goalProgress} />
      </div>

      {/* Daily Guide Headers */}
      <div className="mt-5 rounded-lg border border-border bg-surface-raised p-4" dir="auto">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-brand">Today</p>
        <div className="mt-2 text-[12px] text-ink-primary font-medium">
          {insight.currentTrack === "frontend" && "Frontend Engineering"}
          {insight.currentTrack === "computer-science" && "Computer Science"}
          {insight.currentTrack === "problem-solving" && "Problem Solving"}
        </div>
        <div className="text-[11px] text-ink-tertiary">
          {insight.currentStage?.title}
        </div>
        <div className="mt-2 text-[10px] text-ink-secondary bg-surface px-2 py-1 inline-block rounded">
          تاريخ الإنجاز المتوقع: {insight.estimatedCompletionDate}
        </div>
      </div>

      {/* Current Lesson */}
      {/* <div className="mt-4 rounded-lg border border-border bg-surface p-4" dir="auto">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-tertiary mb-2">What should I do next?</p>
        {insight.currentLesson ? (
          <>
            <p className="text-[13px] font-semibold text-ink-primary line-clamp-2">
              {insight.mentorMessages.whatToStudy}
            </p>
            <p className="mt-1 text-[11px] text-ink-tertiary line-clamp-1">
              {cleanLessonTitle(insight.currentLesson.title)}
            </p>
            <div className="mt-3 flex items-center justify-between text-[11px] text-ink-secondary">
              <span className="flex items-center gap-1"><Clock className="h-3 w-3"/> {insight.currentLesson.actualHours}h / {insight.currentLesson.estimatedHours}h</span>
              <span className="text-brand font-mono">{insight.currentLesson.completionPercentage}%</span>
            </div>
            {currentLessonStepsTotal > 0 && (
              <div className="mt-1 text-[10px] text-ink-tertiary">
                Step {Math.min(currentLessonStepsCompleted + 1, currentLessonStepsTotal)} of {currentLessonStepsTotal}
              </div>
            )}
            
            <div className="mt-3 space-y-1.5">
              <p className="text-[10px] font-medium text-ink-secondary">Today's task</p>
              {insight.currentLessonTasks.length > 0 ? (
                insight.currentLessonTasks.map(task => (
                  <div key={task.id} className="text-[11px] text-ink-tertiary flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-border-subtle" />
                    {task.label}
                  </div>
                ))
              ) : (
                <div className="text-[11px] text-success">تم إنهاء المهام!</div>
              )}
            </div>
            <div className="mt-3 rounded-md border border-brand/15 bg-brand/5 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-brand">Why today?</p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-secondary">
                {insight.mentorMessages.why}
              </p>
            </div>
          </>
        ) : (
          <p className="text-[12px] text-ink-tertiary">لا يوجد درس قيد المذاكرة.</p>
        )}
      </div> */}

      {/* Suggested Problem */}
      {insight.suggestedProblem && (
        <div className="mt-4 rounded-lg border border-warning/20 bg-warning/5 p-4" dir="auto">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-warning mb-1">Today's Problem</p>
          <p className="text-[12px] font-medium text-ink-primary">{cleanLessonTitle(insight.suggestedProblem.title)}</p>
          <p className="mt-1 text-[11px] text-ink-tertiary">{insight.currentStage?.title}</p>
        </div>
      )}

      {/* Locked / Next unlock */}
      {insight.nextLesson && (
        <div className="mt-4 rounded-lg border border-border/60 bg-surface/50 p-4 opacity-80" dir="auto">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-tertiary">
            <Lock className="h-3 w-3" />
            Locked
          </p>
          <p className="mt-1 text-[12px] font-medium text-ink-secondary line-clamp-2">
            {insight.mentorMessages.nextLesson}
          </p>
        </div>
      )}

      <div className="mt-4 rounded-lg border border-border bg-surface p-4" dir="auto">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-tertiary">Later</p>
        <p className="mt-1 text-[12px] font-medium text-ink-secondary">
          {insight.mentorMessages.whatCanWait}
        </p>
      </div>

      {insight.mentorMessages.blocking && (
        <div className="mt-4 rounded-lg border border-warning/20 bg-warning/5 p-4" dir="auto">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-warning">Locked</p>
          <p className="mt-1 text-[12px] text-ink-secondary">{insight.mentorMessages.blocking}</p>
        </div>
      )}

      {/* Needing Review */}
      {insight.needingReview.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center gap-1.5 text-warning mb-2">
            <RotateCcw className="h-3.5 w-3.5" />
            <p className="text-[11px] font-semibold uppercase tracking-wider">مراجعات مستحقة اليوم ({insight.needingReview.length})</p>
          </div>
          <ul className="space-y-1.5 max-h-[140px] overflow-y-auto custom-scrollbar">
            {insight.needingReview.map(les => (
              <li key={les.id} className="text-[11px] text-ink-secondary bg-surface p-2 rounded border border-border-subtle flex justify-between items-center gap-2">
                <span className="truncate flex-1 font-medium">{les.title}</span>
                <span className="text-[9px] text-warning font-semibold bg-warning/10 px-1.5 py-0.5 rounded leading-none">#{les.reviewIteration}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
