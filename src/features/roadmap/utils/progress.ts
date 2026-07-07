import type { LessonStatus, Module, RoadmapProgress, Stage } from "@/types/shared";

export function deriveLessonStatus(lessons: { status: LessonStatus }[]): LessonStatus {
  if (lessons.every((lesson) => lesson.status === "completed")) return "completed";
  if (lessons.some((lesson) => lesson.status === "in-progress")) return "in-progress";
  if (lessons.some((lesson) => lesson.status === "needs-review")) return "needs-review";
  if (lessons.every((lesson) => lesson.status === "locked")) return "locked";
  return "not-started";
}

export function recalculateRoadmap(roadmap: Stage[]): Stage[] {
  return roadmap.map((stage) => {
    const modules: Module[] = stage.modules.map((roadmapModule) => ({
      ...roadmapModule,
      status: deriveLessonStatus(roadmapModule.lessons),
    }));

    return {
      ...stage,
      modules,
      status: deriveLessonStatus(modules.flatMap((module) => module.lessons)),
    };
  });
}

export function getRoadmapProgress(roadmap: Stage[]): RoadmapProgress {
  const lessons = roadmap.flatMap((stage) => stage.modules.flatMap((module) => module.lessons));
  const completedLessons = lessons.filter((lesson) => lesson.status === "completed").length;
  const totalLessons = lessons.length;
  const remainingLessons = Math.max(0, totalLessons - completedLessons);
  const estimatedRemainingMinutes = lessons
    .filter((lesson) => lesson.status !== "completed")
    .reduce((total, lesson) => total + lesson.estimatedMinutes, 0);

  return {
    overallCompletion: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    completedLessons,
    totalLessons,
    remainingLessons,
    estimatedRemainingMinutes,
  };
}

export function findCurrentLesson(roadmap: Stage[]) {
  for (const stage of roadmap) {
    for (const mod of stage.modules) {
      const lesson =
        mod.lessons.find((item) => item.status === "in-progress") ??
        mod.lessons.find((item) => item.status === "unlocked" || item.status === "not-started" || item.status === "needs-review");
      if (lesson) return { stage, module: mod, lesson };
    }
  }

  const firstStage = roadmap[0];
  const firstModule = firstStage?.modules[0];
  const firstLesson = firstModule?.lessons[0];
  if (!firstStage || !firstModule || !firstLesson) return null;
  return { stage: firstStage, module: firstModule, lesson: firstLesson };
}

export function unlockNextLesson(roadmap: Stage[], completedLessonId: string): Stage[] {
  // Deep clone the roadmap to avoid mutating the original
  const newRoadmap = JSON.parse(JSON.stringify(roadmap)) as Stage[];
  
  let foundCompleted = false;
  let unlockedNext = false;

  for (const stage of newRoadmap) {
    for (const mod of stage.modules) {
      for (const lesson of mod.lessons) {
        if (unlockedNext) return newRoadmap;

        if (foundCompleted && lesson.status === "locked") {
          lesson.status = "unlocked";
          unlockedNext = true;
          return newRoadmap;
        }

        if (lesson.id === completedLessonId) {
          foundCompleted = true;
        }
      }
    }
  }

  return newRoadmap;
}
