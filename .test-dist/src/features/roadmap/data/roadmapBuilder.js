"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildRoadmap = buildRoadmap;
const curriculum_1 = require("./curriculum");
const metadataGenerator_1 = require("./metadataGenerator");
// ─── Estimated Hours ──────────────────────────────────────────────────────────
function getEstimatedHours(track) {
    if (track === "software-engineering")
        return 7;
    if (track === "computer-systems")
        return 7;
    if (track === "databases")
        return 7;
    if (track === "computer-science")
        return 8;
    if (track === "problem-solving")
        return 12;
    return 6; // frontend
}
// ─── Workflow Generation ──────────────────────────────────────────────────────
function makeStep(id, label, status) {
    return { id, label, status, completionPercentage: 0 };
}
function buildWorkflow(track, isFirstStep) {
    const first = isFirstStep ? "not-started" : "locked";
    const locked = "locked";
    if (track === "problem-solving") {
        return [
            makeStep("problem-solving", "Problem Solving", first),
            makeStep("review", "Review", locked),
            makeStep("mock-interview", "Mock Interview", locked),
        ];
    }
    if (track === "computer-science") {
        return [
            makeStep("study", "Study", first),
            makeStep("exercises", "Exercises", locked),
            makeStep("problem-solving", "Problem Solving", locked),
            makeStep("review", "Review", locked),
        ];
    }
    // frontend
    return [
        makeStep("study", "Study", first),
        makeStep("exercises", "Exercises", locked),
        makeStep("problem-solving", "Problem Solving", locked),
        makeStep("mini-project", "Mini Project", locked),
        makeStep("review", "Review", locked),
        makeStep("mock-interview", "Mock Interview", locked),
    ];
}
// ─── Track state tracker ──────────────────────────────────────────────────────
// All three tracks start simultaneously. The first stage of each track is
// not-started, and every subsequent stage within the same track is locked
// until the previous one is completed.
const FIRST_STAGE_PER_TRACK = {};
function isFirstStageForTrack(track) {
    if (!FIRST_STAGE_PER_TRACK[track]) {
        FIRST_STAGE_PER_TRACK[track] = true;
        return true;
    }
    return false;
}
// ─── Builder ──────────────────────────────────────────────────────────────────
function buildRoadmap() {
    // Reset tracker for deterministic multi-call safety
    for (const key in FIRST_STAGE_PER_TRACK) {
        delete FIRST_STAGE_PER_TRACK[key];
    }
    // Track the last stage ID per track for prerequisite chaining
    const lastStageIdPerTrack = {};
    // Track the last lesson ID per stage for prerequisite chaining
    const stages = [];
    for (const currStage of curriculum_1.curriculumBlueprint.stages) {
        const track = currStage.track;
        const isFirstStage = isFirstStageForTrack(track);
        const stageStatus = isFirstStage ? "not-started" : "locked";
        const stagePrerequisites = lastStageIdPerTrack[track] ? [lastStageIdPerTrack[track]] : [];
        let lastLessonIdInStage;
        const modules = [];
        for (let mIdx = 0; mIdx < currStage.modules.length; mIdx++) {
            const currModule = currStage.modules[mIdx];
            if (!currModule)
                continue;
            const isFirstModule = mIdx === 0;
            const moduleStatus = isFirstStage && isFirstModule ? "not-started" : "locked";
            const modulePrerequisites = lastLessonIdInStage ? [lastLessonIdInStage] : [];
            const lessons = [];
            for (let lIdx = 0; lIdx < currModule.lessons.length; lIdx++) {
                const currLesson = currModule.lessons[lIdx];
                if (!currLesson)
                    continue;
                const isFirstLesson = isFirstModule && lIdx === 0;
                const lessonUnlocked = isFirstStage && isFirstLesson;
                const lessonStatus = lessonUnlocked ? "not-started" : "locked";
                const metadata = (0, metadataGenerator_1.generateLessonMetadata)(currLesson.id, currLesson.title, track, currStage.id);
                const lesson = {
                    id: currLesson.id,
                    title: currLesson.title,
                    parentId: currModule.id,
                    order: lIdx + 1,
                    status: lessonStatus,
                    estimatedHours: getEstimatedHours(track),
                    actualHours: 0,
                    completionPercentage: 0,
                    prerequisites: lIdx === 0 ? modulePrerequisites : [lessons[lIdx - 1].id],
                    workflow: buildWorkflow(track, lessonUnlocked),
                    reviewIteration: 0,
                    mastery: 0,
                    expectedOutcomes: metadata.expectedOutcomes,
                    metadata,
                };
                lessons.push(lesson);
                lastLessonIdInStage = lesson.id;
            }
            const module = {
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
        const stage = {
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
            ...{ version: curriculum_1.CURRICULUM_VERSION },
        };
        stages.push(stage);
        lastStageIdPerTrack[track] = currStage.id;
    }
    return stages;
}
