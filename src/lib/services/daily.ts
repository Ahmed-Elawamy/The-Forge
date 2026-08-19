import type { DailyTask, Stage, Lesson, WorkflowStepType, SuperTrack } from "@/types/shared";
import { getSuperTrack } from "@/features/roadmap/data/roadmapBuilder";

function getStepCategory(stepId: WorkflowStepType): "study" | "practice" | "project" | "review" {
  if (stepId === "study") return "study";
  if (stepId === "mini-project") return "project";
  if (stepId === "review") return "review";
  return "practice"; // exercises, problem-solving, mock-interview
}

function cleanLessonTitle(title: string) {
  return title.replace(/\s*\(Target:\s*\d+\s+problems\)\s*$/, "");
}

const TRACK_ORDER: SuperTrack[] = ["frontend", "foundation", "problem-solving"];
const TRACK_LABELS: Record<SuperTrack, string> = {
  frontend: "Frontend Engineering",
  foundation: "Foundation / CS",
  "problem-solving": "Problem Solving",
};

function findActiveWorkflowStep(lesson: Lesson) {
  if (!lesson.workflow || lesson.workflow.length === 0) {
    return null;
  }

  return lesson.workflow.find((step) => step.status === "not-started") ?? null;
}

function getCurrentLessonForTrack(roadmap: Stage[], track: SuperTrack) {
  const stages = roadmap.filter((stage) => getSuperTrack(stage.id) === track);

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

export function getCurrentFoundationLesson(roadmap: Stage[]) {
  return getCurrentLessonForTrack(roadmap, "foundation");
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

  const lessons = [
    getCurrentFrontendLesson(roadmap),
    getCurrentFoundationLesson(roadmap),
    getCurrentProblemSolvingLesson(roadmap),
  ].filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));

  for (const item of lessons) {
    const activeStep = findActiveWorkflowStep(item.lesson);
    const superTrack = getSuperTrack(item.stage.id);
    const task: DailyTask = {
      id: `task:${superTrack}:${item.lesson.id}`,
      title: cleanLessonTitle(item.lesson.title),
      category: activeStep ? getStepCategory(activeStep.id) : "study",
      isDone: false,
      track: superTrack,
      stageTitle: item.stage.title,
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
  track: SuperTrack;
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

function getSuperTrackProgress(roadmap: Stage[], track: SuperTrack) {
  const trackStages = roadmap.filter((s) => getSuperTrack(s.id) === track);
  const trackLessons = trackStages.flatMap((s) => s.modules.flatMap((m) => m.lessons));
  const totalLessons = trackLessons.length;
  const completedLessons = trackLessons.filter((l) => l.status === "completed").length;
  
  const trackTotalHours = trackStages.reduce((sum, s) => sum + s.estimatedHours, 0);
  let overallCompletion = 0;
  if (trackTotalHours > 0) {
    overallCompletion = Math.round(
      trackStages.reduce((sum, s) => sum + s.completionPercentage * s.estimatedHours, 0) / trackTotalHours
    );
  } else {
    overallCompletion = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  }

  return { overallCompletion, completedLessons, totalLessons };
}

export function buildTodayMissionCards(roadmap: Stage[]): TodayMissionCard[] {
  const cards = TRACK_ORDER.map((track) => {
    const current = getCurrentLessonForTrack(roadmap, track);
    const trackProgress = getSuperTrackProgress(roadmap, track);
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
