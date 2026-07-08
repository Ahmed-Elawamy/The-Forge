"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StageCard } from "@/features/roadmap/components/StageCard";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { storage } from "@/lib/services/storage";
import type { LessonStatus, Stage, WorkflowStepType, StudySession } from "@/types/shared";
import { recalculateRoadmap, getRoadmapProgress, completeWorkflowStep, completeLessonReview, postponeLessonReview, getTodayDateStr, addDaysToDate } from "@/features/roadmap/utils/progress";

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<Stage[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const progress = getRoadmapProgress(roadmap);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      storage.getRoadmap(recalculateRoadmap(defaultRoadmap, [])),
      storage.getStudySessions()
    ]).then(([storedRoadmap, storedSessions]) => {
      if (!cancelled) {
        setSessions(storedSessions);
        setRoadmap(recalculateRoadmap(storedRoadmap, storedSessions));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleWorkflowStepComplete = (lessonId: string, stepId: WorkflowStepType) => {
    setRoadmap((current) => {
      const next = completeWorkflowStep(current, lessonId, stepId, sessions);
      storage.saveRoadmap(next);
      return next;
    });
  };

  const handleCompleteReview = (lessonId: string) => {
    setRoadmap((current) => {
      const next = completeLessonReview(current, lessonId, sessions);
      storage.saveRoadmap(next);
      return next;
    });
  };

  const handlePostponeReview = (lessonId: string) => {
    setRoadmap((current) => {
      const next = postponeLessonReview(current, lessonId, sessions);
      storage.saveRoadmap(next);
      return next;
    });
  };

  const updateLessonStatus = (lessonId: string, status: LessonStatus) => {
    setRoadmap((current) => {
      let next = current.map((stage) => ({
        ...stage,
        modules: stage.modules.map((module) => ({
          ...module,
          lessons: module.lessons.map((lesson) => {
            if (lesson.id === lessonId) {
              const updatedLesson = { ...lesson, status };
              if (status === "completed") {
                updatedLesson.workflow = lesson.workflow.map(w => ({ ...w, status: "completed", completionPercentage: 100 }));
                updatedLesson.completionPercentage = 100;
                updatedLesson.reviewIteration = 1;
                updatedLesson.reviewDate = addDaysToDate(getTodayDateStr(), 1);
              } else if (status === "not-started" || status === "locked") {
                updatedLesson.workflow = lesson.workflow.map((w, idx) => ({
                  ...w,
                  status: idx === 0 ? "not-started" : "locked",
                  completionPercentage: 0
                }));
                updatedLesson.completionPercentage = 0;
              }
              return updatedLesson;
            }
            return lesson;
          }),
        })),
      }));

      next = recalculateRoadmap(next, sessions);
      storage.saveRoadmap(next);
      return next;
    });
  };

  return (
    <AppShell
      title="الخطة"
      subtitle={`${progress.completedLessons}/${progress.totalLessons} Lessons مكتملة، ${progress.remainingLessons} متبقية.`}
      showRightPanel={false}
    >
      <div className="flex flex-col gap-6">
        {roadmap.map((stage, index) => (
          <StageCard
            key={stage.id}
            stage={stage}
            index={index}
            onLessonStatusChange={updateLessonStatus}
            onWorkflowStepComplete={handleWorkflowStepComplete}
            onCompleteReview={handleCompleteReview}
            onPostponeReview={handlePostponeReview}
          />
        ))}
      </div>
    </AppShell>
  );
}
