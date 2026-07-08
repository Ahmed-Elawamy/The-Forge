"use client";

import { useEffect, useState } from "react";
import { Sparkles, Clock, Lock, RotateCcw, AlertTriangle, ThumbsUp, ThumbsDown } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { storage } from "@/lib/services/storage";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { findCurrentLesson, getMentorInsight, recalculateRoadmap } from "@/features/roadmap/utils/progress";
import type { Lesson, Stage, StudyGoal, StudySession } from "@/types/shared";

interface RightPanelProps {
  isOpen: boolean;
}

interface MentorInsightData {
  currentLesson: Lesson | null;
  nextLesson: Lesson | null;
  blockedLessons: Lesson[];
  needingReview: Lesson[];
  strongestStage: Stage | null;
  weakestStage: Stage | null;
}

export function RightPanel({ isOpen }: RightPanelProps) {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [goal, setGoal] = useState<StudyGoal>({
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
  });
  
  const [insight, setInsight] = useState<MentorInsightData>({
    currentLesson: null,
    nextLesson: null,
    blockedLessons: [],
    needingReview: [],
    strongestStage: null,
    weakestStage: null,
  });

  const [current, setCurrent] = useState<{ stage: Stage; module: Module; lesson: Lesson } | null>(null);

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
        setCurrent(findCurrentLesson(calculatedRoadmap));
        
        const mentorInsight = getMentorInsight(calculatedRoadmap);
        setInsight(mentorInsight as unknown as MentorInsightData);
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

  const currentLessonStepsCompleted = insight.currentLesson?.workflow?.filter(w => w.status === "completed").length || 0;
  const currentLessonStepsTotal = insight.currentLesson?.workflow?.length || 0;

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-l border-border bg-canvas transition-all duration-300 xl:flex overflow-y-auto max-h-screen custom-scrollbar",
        isOpen ? "w-72 px-5 py-5 opacity-100 animate-fade-in" : "w-0 overflow-hidden px-0 opacity-0"
      )}
    >
      <div className="flex items-center gap-2 text-ink-primary">
        <Sparkles className="h-4 w-4 text-brand" />
        <h2 className="font-display text-[13px] font-semibold">Mentor Panel</h2>
      </div>

      {/* Goal Tracker */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-tertiary">
          <span>هدف اليوم</span>
          <span className="tabular-mono text-ink-secondary">
            {Math.round(todayMinutes / 60)}h / {goal.targetStudyHours}h
          </span>
        </div>
        <Progress value={goalProgress} />
      </div>

      {/* Current Lesson & Workflow */}
      <div className="mt-5 rounded-lg border border-border bg-surface p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-brand">الدرس الحالي</p>
        {insight.currentLesson ? (
          <>
            <p className="mt-1 text-[13px] font-medium text-ink-primary line-clamp-1">
              {insight.currentLesson.title}
            </p>
            <div className="mt-2 text-[11px] text-ink-secondary space-y-1">
              <div className="flex justify-between">
                <span>خطوات الإكمال:</span>
                <span className="font-semibold text-brand">{currentLessonStepsCompleted}/{currentLessonStepsTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>الوقت الفعلي:</span>
                <span className={cn(
                  "font-medium",
                  insight.currentLesson.actualHours > insight.currentLesson.estimatedHours ? "text-warning" : "text-ink-secondary"
                )}>
                  {insight.currentLesson.actualHours}h / {insight.currentLesson.estimatedHours}h
                </span>
              </div>
            </div>
            {/* Visual Mini Progress Bar */}
            <div className="mt-2.5 h-1.5 w-full bg-border-subtle rounded-full overflow-hidden flex gap-0.5">
              {insight.currentLesson.workflow?.map((step, idx) => (
                <div 
                  key={step.id} 
                  className={cn(
                    "h-full flex-1", 
                    step.status === "completed" 
                      ? "bg-success" 
                      : step.status === "not-started" 
                        ? "bg-brand animate-pulse-subtle" 
                        : "bg-surface-raised"
                  )} 
                />
              ))}
            </div>
          </>
        ) : (
          <p className="mt-1 text-[12px] text-ink-tertiary">لا يوجد درس قيد المذاكرة.</p>
        )}
      </div>

      {/* Next Lesson */}
      {insight.nextLesson && (
        <div className="mt-4 rounded-lg border border-border/60 bg-surface/50 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-tertiary">الدرس التالي</p>
          <p className="mt-1 text-[12px] font-medium text-ink-secondary line-clamp-1">
            {insight.nextLesson.title}
          </p>
          <p className="text-[10px] text-ink-tertiary mt-1">مقدر: {insight.nextLesson.estimatedHours}h</p>
        </div>
      )}

      {/* Strongest & Weakest Stages */}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-success/15 bg-success/5 p-3 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-success">
            <ThumbsUp className="h-3.5 w-3.5" />
            <span className="text-[10px] font-semibold">الأقوى</span>
          </div>
          {insight.strongestStage ? (
            <div className="mt-2">
              <p className="text-[11px] text-ink-primary font-medium truncate" title={insight.strongestStage.title}>
                {insight.strongestStage.title.replace("Stage ", "S")}
              </p>
              <p className="text-[12px] text-success font-semibold mt-0.5">{insight.strongestStage.completionPercentage}%</p>
            </div>
          ) : (
            <p className="text-[10px] text-ink-tertiary mt-2">لا توجد بيانات</p>
          )}
        </div>

        <div className="rounded-lg border border-warning/15 bg-warning/5 p-3 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-warning">
            <ThumbsDown className="h-3.5 w-3.5" />
            <span className="text-[10px] font-semibold">الأضعف</span>
          </div>
          {insight.weakestStage ? (
            <div className="mt-2">
              <p className="text-[11px] text-ink-primary font-medium truncate" title={insight.weakestStage.title}>
                {insight.weakestStage.title.replace("Stage ", "S")}
              </p>
              <p className="text-[12px] text-warning font-semibold mt-0.5">{insight.weakestStage.completionPercentage}%</p>
            </div>
          ) : (
            <p className="text-[10px] text-ink-tertiary mt-2">لا توجد بيانات</p>
          )}
        </div>
      </div>

      {/* Needing Review */}
      {insight.needingReview.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center gap-1.5 text-warning mb-2">
            <RotateCcw className="h-3.5 w-3.5" />
            <p className="text-[11px] font-semibold uppercase tracking-wider">بحاجة للمراجعة ({insight.needingReview.length})</p>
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

      {/* Blocked Lessons */}
      {insight.blockedLessons.length > 0 && (
        <div className="mt-5">
          <div className="flex items-center gap-1.5 text-ink-tertiary mb-2">
            <Lock className="h-3.5 w-3.5" />
            <p className="text-[11px] font-semibold uppercase tracking-wider">المسارات المقفلة ({insight.blockedLessons.length})</p>
          </div>
          <ul className="space-y-1.5 max-h-[140px] overflow-y-auto custom-scrollbar">
            {insight.blockedLessons.slice(0, 4).map(les => (
              <li key={les.id} className="text-[11px] text-ink-tertiary bg-surface-raised p-2 rounded border border-border-subtle opacity-70 flex flex-col gap-0.5">
                <span className="truncate font-medium text-ink-secondary">{les.title}</span>
                <span className="text-[9px] text-ink-tertiary flex items-center gap-1">
                  <AlertTriangle className="h-2.5 w-2.5" />
                  مغلق بالمتطلبات السابقة
                </span>
              </li>
            ))}
            {insight.blockedLessons.length > 4 && (
              <li className="text-[10px] text-ink-tertiary text-center font-medium">+{insight.blockedLessons.length - 4} دروس إضافية مقفلة</li>
            )}
          </ul>
        </div>
      )}
    </aside>
  );
}
