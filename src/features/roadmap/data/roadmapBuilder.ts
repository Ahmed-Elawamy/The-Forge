/**
 * LAYER 3: Roadmap Builder
 *
 * Combines the Curriculum Blueprint with the Metadata Generator
 * to produce the final, fully-populated Stage[] array.
 *
 * Responsibilities:
 *   - Read curriculumBlueprint
 *   - Generate metadata per lesson
 *   - Compute prerequisites deterministically
 *   - Generate workflows per track
 *   - Compute estimated hours per track
 *   - Return Stage[] with stable, slug-based IDs
 */

import { curriculumBlueprint, CURRICULUM_VERSION } from "./curriculum";
import { generateLessonMetadata } from "./metadataGenerator";
import type {
  Stage,
  Module,
  Lesson,
  LessonStatus,
  WorkflowStep,
  WorkflowStepType,
} from "@/types/shared";

// ─── Estimated Hours ──────────────────────────────────────────────────────────

function getEstimatedHours(track: string): number {
  if (track === "software-engineering") return 7;
  if (track === "computer-systems") return 7;
  if (track === "databases") return 7;
  if (track === "computer-science") return 8;
  if (track === "problem-solving") return 12;
  return 6; // frontend
}

// ─── Workflow Generation ──────────────────────────────────────────────────────

function makeStep(id: WorkflowStepType, label: string, status: "not-started" | "locked"): WorkflowStep {
  return { id, label, status, completionPercentage: 0 };
}

function buildWorkflow(track: string, isFirstStep: boolean): WorkflowStep[] {
  const first = isFirstStep ? "not-started" : "locked";
  const locked = "locked" as const;

  if (track === "problem-solving") {
    return [
      makeStep("problem-solving", "Problem Solving", first),
      makeStep("review",          "Review",          locked),
      makeStep("mock-interview",  "Mock Interview",  locked),
    ];
  }

  if (track === "computer-science") {
    return [
      makeStep("study",           "Study",           first),
      makeStep("exercises",       "Exercises",       locked),
      makeStep("problem-solving", "Problem Solving", locked),
      makeStep("review",          "Review",          locked),
    ];
  }

  // frontend
  return [
    makeStep("study",           "Study",           first),
    makeStep("exercises",       "Exercises",       locked),
    makeStep("problem-solving", "Problem Solving", locked),
    makeStep("mini-project",    "Mini Project",    locked),
    makeStep("review",          "Review",          locked),
    makeStep("mock-interview",  "Mock Interview",  locked),
  ];
}

// ─── Track state tracker ──────────────────────────────────────────────────────
// All three tracks start simultaneously. The first stage of each track is
// not-started, and every subsequent stage within the same track is locked
// until the previous one is completed.

const FIRST_STAGE_PER_TRACK: Record<string, boolean> = {};

function isFirstStageForTrack(track: string): boolean {
  if (!FIRST_STAGE_PER_TRACK[track]) {
    FIRST_STAGE_PER_TRACK[track] = true;
    return true;
  }
  return false;
}

// ─── Builder ──────────────────────────────────────────────────────────────────

export function buildRoadmap(): Stage[] {
  // Reset tracker for deterministic multi-call safety
  for (const key in FIRST_STAGE_PER_TRACK) {
    delete FIRST_STAGE_PER_TRACK[key];
  }

  // Track the last stage ID per track for prerequisite chaining
  const lastStageIdPerTrack: Record<string, string> = {};
  // Track the last lesson ID per stage for prerequisite chaining
  const stages: Stage[] = [];

  for (const currStage of curriculumBlueprint.stages) {
    const track = currStage.track;
    const isFirstStage = isFirstStageForTrack(track);
    const stageStatus: LessonStatus = isFirstStage ? "not-started" : "locked";
    const stagePrerequisites = lastStageIdPerTrack[track] ? [lastStageIdPerTrack[track]] : [];

    let lastLessonIdInStage: string | undefined;
    const modules: Module[] = [];

    for (let mIdx = 0; mIdx < currStage.modules.length; mIdx++) {
      const currModule = currStage.modules[mIdx];
      if (!currModule) continue;
      const isFirstModule = mIdx === 0;
      const moduleStatus: LessonStatus = isFirstStage && isFirstModule ? "not-started" : "locked";
      const modulePrerequisites: string[] = lastLessonIdInStage ? [lastLessonIdInStage] : [];

      const lessons: Lesson[] = [];

      for (let lIdx = 0; lIdx < currModule.lessons.length; lIdx++) {
        const currLesson = currModule.lessons[lIdx];
        if (!currLesson) continue;
        const isFirstLesson = isFirstModule && lIdx === 0;
        const lessonUnlocked = isFirstStage && isFirstLesson;
        const lessonStatus: LessonStatus = lessonUnlocked ? "not-started" : "locked";

        const metadata = generateLessonMetadata(
          currLesson.id,
          currLesson.title,
          track,
          currStage.id,
        );

        const lesson: Lesson = {
          id: currLesson.id,
          title: currLesson.title,
          parentId: currModule.id,
          order: lIdx + 1,
          status: lessonStatus,
          estimatedHours: getEstimatedHours(track),
          actualHours: 0,
          completionPercentage: 0,
          prerequisites: lIdx === 0 ? modulePrerequisites : [lessons[lIdx - 1]!.id],
          workflow: buildWorkflow(track, lessonUnlocked),
          reviewIteration: 0,
          mastery: 0,
          expectedOutcomes: metadata.expectedOutcomes,
          metadata,
        };

        lessons.push(lesson);
        lastLessonIdInStage = lesson.id;
      }

      const module: Module = {
        id: currModule.id,
        title: currModule.title,
        description: `${currModule.title} — part of ${currStage.title}`,
        parentId: currStage.id,
        order: mIdx + 1,
        status: moduleStatus,
        estimatedHours: lessons.reduce((sum, l) => sum + l.estimatedHours, 0),
        actualHours: 0,
        completionPercentage: 0,
        prerequisites: modulePrerequisites,
        lessons,
      };

      modules.push(module);
    }

    const totalHours = modules.reduce((sum, m) => sum + m.estimatedHours, 0);

    const stage: Stage = {
      id: currStage.id,
      title: currStage.title,
      description: `${currStage.title} — ${track} track`,
      track,
      parentId: null,
      order: stages.filter(s => s.track === track).length + 1,
      status: stageStatus,
      estimatedHours: totalHours,
      actualHours: 0,
      completionPercentage: 0,
      prerequisites: stagePrerequisites,
      modules,
      // Attach version via type assertion — Stage in shared.ts doesn't have version yet
      // but we spread it so future consumers can read it.
      ...({ version: CURRICULUM_VERSION } as object),
    } as Stage;

    stages.push(stage);
    lastStageIdPerTrack[track] = currStage.id;
  }

  return stages;
}
