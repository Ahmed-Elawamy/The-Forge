import type { DailyTask, Stage, Lesson, WorkflowStepType, RoadmapProgress } from "@/types/shared";
import { getRoadmapProgress } from "@/features/roadmap/utils/roadmapEngine";

function getStepCategory(stepId: WorkflowStepType): "study" | "practice" | "project" | "review" {
  if (stepId === "study") return "study";
  if (stepId === "mini-project") return "project";
  if (stepId === "review") return "review";
  return "practice"; // exercises, problem-solving, mock-interview
}

function cleanLessonTitle(title: string) {
  return title.replace(/\s*\(Target:\s*\d+\s+problems\)\s*$/, "");
}

const TRACK_ORDER: DailyTask["track"][] = ["frontend", "algorithms", "data-structures", "problem-solving"];
const TRACK_LABELS: Record<DailyTask["track"], string> = {
  frontend: "Frontend Engineering",
  algorithms: "Algorithms",
  "data-structures": "Data Structures",
  "problem-solving": "Problem Solving",
};

function findActiveWorkflowStep(lesson: Lesson) {
  if (!lesson.workflow || lesson.workflow.length === 0) {
    return null;
  }

  return lesson.workflow.find((step) => step.status === "not-started") ?? null;
}

function getCurrentLessonForTrack(roadmap: Stage[], track: DailyTask["track"]) {
  const stages = roadmap.filter((stage) => stage.track === track);

  for (const stage of stages) {
    for (const module of stage.modules) {
      for (const lesson of module.lessons) {
        if (lesson.status !== "completed" && lesson.status !== "locked") {
          return { stage, module, lesson };
        }
      }
    }
  }

  return null;
}

export function getCurrentFrontendLesson(roadmap: Stage[]) {
  return getCurrentLessonForTrack(roadmap, "frontend");
}

export function getCurrentAlgorithmsLesson(roadmap: Stage[]) {
  return getCurrentLessonForTrack(roadmap, "algorithms");
}

export function getCurrentDataStructuresLesson(roadmap: Stage[]) {
  return getCurrentLessonForTrack(roadmap, "data-structures");
}

export function getCurrentProblemSolvingLesson(roadmap: Stage[]) {
  return getCurrentLessonForTrack(roadmap, "problem-solving");
}

/**
 * Returns exactly one task per active track based on current roadmap state.
 * Each task represents the current lesson assignment for that track.
 * Completion is tracked separately by the daily plan store.
 */
export function getTodayTasks(roadmap: Stage[]): DailyTask[] {
  const tasks: DailyTask[] = [];

  const lessons: Array<NonNullable<ReturnType<typeof getCurrentFrontendLesson>>> = [
    getCurrentFrontendLesson(roadmap),
    getCurrentAlgorithmsLesson(roadmap),
    getCurrentDataStructuresLesson(roadmap),
    getCurrentProblemSolvingLesson(roadmap),
  ].filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));

  for (const item of lessons) {
    const activeStep = findActiveWorkflowStep(item.lesson);
    const task: DailyTask = {
      id: `task:${item.stage.track}:${item.lesson.id}`,
      title: cleanLessonTitle(item.lesson.title),
      category: activeStep ? getStepCategory(activeStep.id) : "study",
      isDone: false,
      track: item.stage.track as DailyTask["track"],
      lessonId: item.lesson.id,
      actionId: activeStep?.id,
    };
    tasks.push(task);
  }
  return tasks;
}

// Legacy function for backward compatibility - now just wraps getTodayTasks
export function getActiveStudyTasks(roadmap: Stage[]): DailyTask[] {
  return getTodayTasks(roadmap);
}

export function buildTodayMissionTasks(roadmap: Stage[]): DailyTask[] {
  return getTodayTasks(roadmap);
}

export interface TodayMissionCard {
  track: DailyTask["track"];
  label: string;
  currentTopic: string;
  estimatedMinutes: number;
  progress: number;
  completedLessons: number;
  totalLessons: number;
  lessonId: string | null;
  stageId: string | null;
  moduleId: string | null;
  canContinue: boolean;
}

function getTrackProgress(progress: RoadmapProgress, track: DailyTask["track"]) {
  switch (track) {
    case "frontend":
      return progress.frontendProgress;
    case "algorithms":
      return progress.algorithmsProgress;
    case "data-structures":
      return progress.dataStructuresProgress;
    case "problem-solving":
      return progress.problemSolvingProgress;
  }
}

export function buildTodayMissionCards(roadmap: Stage[]): TodayMissionCard[] {
  const progress = getRoadmapProgress(roadmap);

  const cards = TRACK_ORDER.map((track) => {
    const current = getCurrentLessonForTrack(roadmap, track);
    const trackProgress = getTrackProgress(progress, track);
    const activeStep = current ? findActiveWorkflowStep(current.lesson) : null;
    const currentTopic = current
      ? activeStep
        ? `${activeStep.label}: ${cleanLessonTitle(current.lesson.title)}`
        : cleanLessonTitle(current.lesson.title)
      : "No unlocked lesson yet";
    const estimatedMinutes = 0; // No longer used for scheduling

    return {
      track,
      label: TRACK_LABELS[track],
      currentTopic,
      estimatedMinutes,
      progress: trackProgress.overallCompletion,
      completedLessons: trackProgress.completedLessons,
      totalLessons: trackProgress.totalLessons,
      lessonId: current?.lesson.id ?? null,
      stageId: current?.stage.id ?? null,
      moduleId: current?.module.id ?? null,
      canContinue: Boolean(current?.lesson.id),
    };
  });

  return cards;
}
