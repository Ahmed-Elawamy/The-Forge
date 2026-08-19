import { addDaysToDate, getTodayDateStr } from "@/features/roadmap/utils/roadmapEngine";
import { getSuperTrack } from "@/features/roadmap/data/roadmapBuilder";
import type { DailyAssignment, DailyPlan, DailyTask, Lesson, Stage, SuperTrack } from "@/types/shared";

const DAILY_TRACKS: SuperTrack[] = ["frontend", "foundation", "problem-solving"];

type LessonCursor = {
  stageId: string;
  moduleId: string;
  lesson: Lesson;
};

function isRoadmapCompleted(lesson: Lesson) {
  return lesson.status === "completed" || lesson.status === "needs-review";
}

function getTrackLessons(roadmap: Stage[], track: SuperTrack): LessonCursor[] {
  const lessons: LessonCursor[] = [];

  for (const stage of roadmap) {
    if (getSuperTrack(stage.id) !== track) continue;

    for (const module of stage.modules) {
      for (const lesson of module.lessons) {
        lessons.push({
          stageId: stage.id,
          moduleId: module.id,
          lesson,
        });
      }
    }
  }

  return lessons;
}

function findLessonIndex(sequence: LessonCursor[], lessonId: string) {
  return sequence.findIndex((cursor) => cursor.lesson.id === lessonId);
}

function isSkippable(lesson: Lesson): boolean {
  return lesson.status === "completed" || lesson.status === "needs-review" || lesson.status === "locked";
}

function selectNextLesson(sequence: LessonCursor[], previousLessonId: string | null | undefined) {
  const previousIndex = previousLessonId ? findLessonIndex(sequence, previousLessonId) : -1;
  const startIndex = previousIndex >= 0 ? previousIndex + 1 : 0;

  for (let index = startIndex; index < sequence.length; index++) {
    const cursor = sequence[index];
    if (!cursor) continue;
    if (isRoadmapCompleted(cursor.lesson)) continue;
    return cursor;
  }

  return null;
}

function selectInitialLesson(sequence: LessonCursor[]) {
  for (const cursor of sequence) {
    if (!isSkippable(cursor.lesson)) {
      return cursor;
    }
  }

  return null;
}

function normalizedAssignments(assignments: DailyAssignment[]) {
  const seen = new Set<string>();
  return assignments.filter((assignment) => {
    if (seen.has(assignment.track)) return false;
    seen.add(assignment.track);
    return true;
  });
}

function buildAssignmentsFromPlan(roadmap: Stage[], previousPlan?: DailyPlan | null): DailyAssignment[] {
  return DAILY_TRACKS.map((track) => {
    const sequence = getTrackLessons(roadmap, track);
    const previousAssignment = previousPlan?.assignments.find((assignment) => assignment.track === track) ?? null;
    const selected = previousAssignment
      ? selectNextLesson(sequence, previousAssignment.lessonId)
      : selectInitialLesson(sequence);

    if (!selected) {
      return null;
    }

    const result: DailyAssignment = {
      track,
      lessonId: selected.lesson.id,
      completed: false,
    };
    return result;
  }).filter((assignment): assignment is DailyAssignment => Boolean(assignment));
}

export function buildInitialDailyPlan(roadmap: Stage[], planningDate: string): DailyPlan {
  return {
    planningDate,
    assignments: buildAssignmentsFromPlan(roadmap),
    version: 1,
  };
}

export function advanceDailyPlan(previousPlan: DailyPlan, roadmap: Stage[]): DailyPlan {
  return {
    planningDate: addDaysToDate(previousPlan.planningDate, 1),
    assignments: buildAssignmentsFromPlan(roadmap, previousPlan),
    version: previousPlan.version ?? 1,
  };
}

export function normalizeDailyPlan(plan: DailyPlan): DailyPlan {
  return {
    planningDate: plan.planningDate || getTodayDateStr(),
    assignments: normalizedAssignments(plan.assignments).map((assignment) => ({
      track: assignment.track,
      lessonId: assignment.lessonId,
      completed: Boolean(assignment.completed),
    })),
    version: plan.version ?? 1,
  };
}

export function getTrackLessonsForPlan(roadmap: Stage[], track: SuperTrack) {
  return getTrackLessons(roadmap, track);
}
