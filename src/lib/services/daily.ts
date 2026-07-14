import type { DailyPlan, DailyTask, Stage, Lesson, WorkflowStepType, RoadmapProgress } from "@/types/shared";
import { getTodayDateStr, getRoadmapProgress } from "@/features/roadmap/utils/roadmapEngine";

export const DEFAULT_DAILY_HOURS = 3;

function getStepCategory(stepId: WorkflowStepType): "study" | "practice" | "project" | "review" {
  if (stepId === "study") return "study";
  if (stepId === "mini-project") return "project";
  if (stepId === "review") return "review";
  return "practice"; // exercises, problem-solving, mock-interview
}

export function getPlannedTaskMinutes(stepId: WorkflowStepType): number {
  switch (stepId) {
    case "study":
      return 45;
    case "exercises":
      return 25;
    case "problem-solving":
      return 20;
    case "mini-project":
      return 45;
    case "review":
      return 20;
    case "mock-interview":
      return 45;
    default:
      return 30;
  }
}

function cleanLessonTitle(title: string) {
  return title.replace(/\s*\(Target:\s*\d+\s+problems\)\s*$/, "");
}

const TRACK_ORDER: DailyTask["track"][] = ["frontend", "computer-science", "problem-solving"];
const TRACK_LABELS: Record<DailyTask["track"], string> = {
  frontend: "Frontend Engineering",
  "computer-science": "Computer Science",
  "problem-solving": "Problem Solving",
};

function findNextLessonForTrack(roadmap: Stage[], track: DailyTask["track"]) {
  for (const stage of roadmap) {
    if (stage.track !== track) continue;
    for (const mod of stage.modules) {
      for (const les of mod.lessons) {
        if (les.status !== "completed") {
          return { stage, module: mod, lesson: les };
        }
      }
    }
  }
  return null;
}

function findActiveWorkflowStep(lesson: Lesson) {
  return lesson.workflow.find((step) => step.status === "not-started") ??
    lesson.workflow.find((step) => step.status !== "completed" && step.status !== "locked") ??
    null;
}

function collectTaskForTrack(roadmap: Stage[], track: DailyTask["track"]): DailyTask | null {
  const next = findNextLessonForTrack(roadmap, track);
  if (!next) return null;

  const activeStep = findActiveWorkflowStep(next.lesson);
  if (!activeStep) {
    return {
      id: `task:${track}:${next.lesson.id}:study`,
      title: cleanLessonTitle(next.lesson.title),
      category: "study" as const,
      estimatedMinutes: getPlannedTaskMinutes("study"),
      isDone: false,
      track,
      lessonId: next.lesson.id,
      actionId: "study" as const,
    };
  }

  return {
    id: `task:${track}:${next.lesson.id}:${activeStep.id}`,
    title: cleanLessonTitle(next.lesson.title),
    category: getStepCategory(activeStep.id),
    estimatedMinutes: getPlannedTaskMinutes(activeStep.id),
    isDone: false,
    track,
    lessonId: next.lesson.id,
    actionId: activeStep.id,
  };
}

function collectDueReviews(roadmap: Stage[]) {
  return roadmap.flatMap((stage) =>
    stage.modules.flatMap((module) =>
      module.lessons
        .filter((lesson) => lesson.status === "needs-review")
        .map((lesson) => ({ stage, module, lesson }))
  )
  ).sort((a, b) => {
    const dateA = a.lesson.reviewDate ?? "";
    const dateB = b.lesson.reviewDate ?? "";
    if (dateA !== dateB) return dateA.localeCompare(dateB);
    if (a.stage.order !== b.stage.order) return a.stage.order - b.stage.order;
    if (a.module.order !== b.module.order) return a.module.order - b.module.order;
    return a.lesson.order - b.lesson.order;
  });
}

function collectActiveTasksForTrack(roadmap: Stage[], track: DailyTask["track"]) {
  const tasks: DailyTask[] = [];

  for (const stage of roadmap) {
    if (stage.track !== track) continue;
    for (const mod of stage.modules) {
      for (const lesson of mod.lessons) {
        const activeStep = findActiveWorkflowStep(lesson);
        if (!activeStep) continue;

        const taskMinutes = getPlannedTaskMinutes(activeStep.id);
        const titlePrefix = track === "frontend"
          ? "Frontend"
          : track === "computer-science"
            ? "Computer Science"
            : "Problem Solving";
        const taskTitle =
          track === "problem-solving" && activeStep.id === "problem-solving"
            ? `Today's Problem: ${cleanLessonTitle(lesson.title)}`
            : `${titlePrefix}: ${activeStep.label} - ${cleanLessonTitle(lesson.title)}`;

        tasks.push({
          id: `task:${track}:${lesson.id}:${activeStep.id}`,
          title: taskTitle,
          category: getStepCategory(activeStep.id),
          estimatedMinutes: taskMinutes,
          isDone: false,
          track,
          lessonId: lesson.id,
          actionId: activeStep.id,
        });
      }
    }
  }

  return tasks;
}

function collectPlannedTasks(roadmap: Stage[]): DailyTask[] {
  const primaryTasks = TRACK_ORDER
    .map((track) => collectTaskForTrack(roadmap, track))
    .filter((task): task is DailyTask => task !== null);
  const followUpTasks = TRACK_ORDER.flatMap((track) => collectActiveTasksForTrack(roadmap, track))
    .filter((task) => !primaryTasks.some((primary) => primary.id === task.id));
  const reviews = collectDueReviews(roadmap).map((review) => ({
    id: `review:${review.lesson.id}`,
    title: `Review: ${cleanLessonTitle(review.lesson.title)}`,
    category: "review" as const,
    estimatedMinutes: getPlannedTaskMinutes("review"),
    isDone: false,
    track: review.stage.track as DailyTask["track"],
    lessonId: review.lesson.id,
    actionId: "review" as const,
  }));

  const seen = new Set<string>();
  const orderedTasks: DailyTask[] = [];

  for (const task of [...primaryTasks, ...followUpTasks, ...reviews]) {
    if (seen.has(task.id)) continue;
    seen.add(task.id);
    orderedTasks.push(task);
  }

  return orderedTasks;
}

export function getActiveStudyTasks(roadmap: Stage[]): DailyTask[] {
  const currentLessons = [
    getCurrentFrontendLesson(roadmap),
    getCurrentComputerScienceLesson(roadmap),
    getCurrentProblemSolvingLesson(roadmap),
  ] as const;

  const tasks = currentLessons
    .map((current, index): DailyTask | null => {
      if (!current) return null;
      const track = TRACK_ORDER[index] as DailyTask["track"];
      const activeStep = findActiveWorkflowStep(current.lesson) ?? { id: "study" as const, label: "Study" };

      return {
        id: `task:${track}:${current.lesson.id}:${activeStep.id}`,
        title: cleanLessonTitle(current.lesson.title),
        category:
          activeStep.id === "study"
            ? "study"
            : activeStep.id === "mini-project"
              ? "project"
              : activeStep.id === "review"
                ? "review"
                : "practice",
        estimatedMinutes: getPlannedTaskMinutes(activeStep.id),
        isDone: false,
        track,
        lessonId: current.lesson.id,
        actionId: activeStep.id,
      };
    })
    .filter((task): task is DailyTask => task !== null);

  return tasks;
}

export function buildTodayMissionTasks(roadmap: Stage[]): DailyTask[] {
  return getActiveStudyTasks(roadmap);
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

function getCurrentLessonForTrack(roadmap: Stage[], track: DailyTask["track"]) {
  const stages = roadmap.filter((stage) => stage.track === track);

  for (const stage of stages) {
    for (const module of stage.modules) {
      for (const lesson of module.lessons) {
        if (lesson.status !== "completed") {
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

export function getCurrentComputerScienceLesson(roadmap: Stage[]) {
  return getCurrentLessonForTrack(roadmap, "computer-science");
}

export function getCurrentProblemSolvingLesson(roadmap: Stage[]) {
  return getCurrentLessonForTrack(roadmap, "problem-solving");
}

function getTrackProgress(progress: RoadmapProgress, track: DailyTask["track"]) {
  switch (track) {
    case "frontend":
      return progress.frontendProgress;
    case "computer-science":
      return progress.csProgress;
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
    const estimatedMinutes = activeStep ? getPlannedTaskMinutes(activeStep.id) : 0;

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

export function buildMissionTasksByIds(roadmap: Stage[], taskIds: string[]): DailyTask[] {
  const catalog = collectPlannedTasks(roadmap);
  const taskMap = new Map(catalog.map((task) => [task.id, task] as const));

  return taskIds
    .map((taskId) => taskMap.get(taskId))
    .filter((task): task is DailyTask => Boolean(task));
}

export function generateDailyPlan(
  roadmap: Stage[],
  availableHours: number = DEFAULT_DAILY_HOURS,
  energyLevel: "Low" | "Normal" | "High" = "Normal",
  carryOverTasks: DailyTask[] = [],
  completedTaskIds: string[] = []
): DailyPlan {
  const MAX_MINUTES = availableHours * 60;
  const tasks: DailyTask[] = [];
  const seen = new Set<string>();
  const completed = new Set(completedTaskIds);
  let scheduledMinutes = 0;

  const addTask = (task: DailyTask, ignoreBudget = false): boolean => {
    if (seen.has(task.id)) return true;
    if (completed.has(task.id)) return true;
    if (!ignoreBudget && scheduledMinutes + task.estimatedMinutes > MAX_MINUTES) {
      return false;
    }
    tasks.push(task);
    seen.add(task.id);
    scheduledMinutes += task.estimatedMinutes;
    return true;
  };

  for (const carryOverTask of carryOverTasks) {
    addTask({ ...carryOverTask }, true);
  }

  for (const task of collectPlannedTasks(roadmap)) {
    if (!addTask(task)) {
      break;
    }
  }

  return {
    date: getTodayDateStr(),
    tasks,
    estimatedTotalMinutes: scheduledMinutes
  };
}
