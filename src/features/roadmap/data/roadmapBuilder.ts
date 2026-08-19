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
  SuperTrack,
} from "@/types/shared";

// ─── SuperTrack Sequences ──────────────────────────────────────────────────────

export const FOUNDATION_SEQUENCE = [
  ...curriculumBlueprint.stages.filter(s => s.track === "data-structures").map(s => s.id),
  ...curriculumBlueprint.stages.filter(s => s.track === "algorithms").map(s => s.id),
  ...curriculumBlueprint.stages.filter(s => s.track === "databases").map(s => s.id),
  "frontend.computer-systems",
  "frontend.networking",
  "frontend.operating-systems",
  ...curriculumBlueprint.stages.filter(s => s.track === "software-engineering").map(s => s.id),
  "frontend.system-design"
];

export const FRONTEND_SEQUENCE = curriculumBlueprint.stages
  .filter(s => s.track === "frontend" && s.id !== "frontend.system-design")
  .map(s => s.id);

export const PS_SEQUENCE = curriculumBlueprint.stages
  .filter(s => s.track === "problem-solving")
  .map(s => s.id);

export function getSuperTrack(stageId: string): SuperTrack {
  if (FOUNDATION_SEQUENCE.includes(stageId)) return "foundation";
  if (PS_SEQUENCE.includes(stageId)) return "problem-solving";
  return "frontend";
}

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

// ─── Builder ──────────────────────────────────────────────────────────────────

export function buildRoadmap(): Stage[] {
  const stages: Stage[] = [];

  for (const currStage of curriculumBlueprint.stages) {
    const track = currStage.track;
    const superTrack = getSuperTrack(currStage.id);
    
    let sequence: string[] = [];
    if (superTrack === "foundation") sequence = FOUNDATION_SEQUENCE;
    else if (superTrack === "frontend") sequence = FRONTEND_SEQUENCE;
    else if (superTrack === "problem-solving") sequence = PS_SEQUENCE;

    const seqIndex = sequence.indexOf(currStage.id);
    const isFirstStage = seqIndex === 0;
    const stagePrerequisites = seqIndex > 0 ? [sequence[seqIndex - 1]] : [];

    const stageStatus: LessonStatus = isFirstStage ? "not-started" : "locked";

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
      track, // Keep original track as requested
      parentId: null,
      order: seqIndex + 1, // Order mapped sequentially for the SuperTrack
      status: stageStatus,
      estimatedHours: totalHours,
      actualHours: 0,
      completionPercentage: 0,
      prerequisites: stagePrerequisites,
      modules,
      ...({ version: CURRICULUM_VERSION } as object),
    } as Stage;

    stages.push(stage);
  }

  return stages;
}
