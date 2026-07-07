"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StageCard } from "@/features/roadmap/components/StageCard";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { recalculateRoadmap, getRoadmapProgress, unlockNextLesson } from "@/features/roadmap/utils/progress";
import { storage } from "@/lib/services/storage";
import type { LessonStatus, Stage } from "@/types/shared";

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState<Stage[]>(recalculateRoadmap(defaultRoadmap));
  const progress = getRoadmapProgress(roadmap);

  useEffect(() => {
    let cancelled = false;
    storage.getRoadmap(recalculateRoadmap(defaultRoadmap)).then((stored) => {
      if (!cancelled) setRoadmap(recalculateRoadmap(stored));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateLessonStatus = (lessonId: string, status: LessonStatus) => {
    setRoadmap((current) => {
      let next = recalculateRoadmap(
        current.map((stage) => ({
          ...stage,
          modules: stage.modules.map((module) => ({
            ...module,
            lessons: module.lessons.map((lesson) => (lesson.id === lessonId ? { ...lesson, status } : lesson)),
          })),
        }))
      );
      
      if (status === "completed") {
        next = unlockNextLesson(next, lessonId);
        next = recalculateRoadmap(next);
      }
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
          <StageCard key={stage.id} stage={stage} index={index} onLessonStatusChange={updateLessonStatus} />
        ))}
      </div>
    </AppShell>
  );
}
