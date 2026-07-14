"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StageCard } from "@/features/roadmap/components/StageCard";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { storage } from "@/lib/services/storage";
import { useStorageRevision } from "@/lib/hooks/useStorageRevision";
import type { LessonStatus, Stage, WorkflowStepType, StudySession } from "@/types/shared";
import { recalculateRoadmap, getRoadmapProgress, completeWorkflowStep, completeLessonReview, postponeLessonReview, getTodayDateStr, addDaysToDate } from "@/features/roadmap/utils/progress";

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<Stage[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const revision = useStorageRevision(["study-sessions", "roadmap"]);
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
  }, [revision]);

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

  const frontendStages = roadmap.filter(s => s.track === "frontend");
  const csStages = roadmap.filter(s => s.track === "computer-science");
  const psStages = roadmap.filter(s => s.track === "problem-solving");

  const renderStages = (stages: Stage[]) => (
    <div className="flex flex-col gap-6">
      {stages.map((stage, index) => (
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
  );

  return (
    <AppShell
      title="الخطة"
      subtitle={`${progress.completedLessons}/${progress.totalLessons} Lessons مكتملة، ${progress.remainingLessons} متبقية.`}
      showRightPanel={false}
    >
      <div className="flex flex-col gap-12">
        
        {frontendStages.length > 0 && (
          <section>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-ink-primary">Frontend Engineering</h2>
              <p className="text-sm text-ink-secondary">المسار الرئيسي لتعلم هندسة الواجهات</p>
            </div>
            {renderStages(frontendStages)}
          </section>
        )}

        {csStages.length > 0 && (
          <section>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-ink-primary">Computer Science</h2>
              <p className="text-sm text-ink-secondary">هياكل البيانات والخوارزميات</p>
            </div>
            {renderStages(csStages)}
          </section>
        )}

        {psStages.length > 0 && (
          <section>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-ink-primary">Problem Solving</h2>
              <p className="text-sm text-ink-secondary">التدريب على حل المشكلات والأنماط</p>
            </div>
            {renderStages(psStages)}
          </section>
        )}

      </div>
    </AppShell>
  );
}
