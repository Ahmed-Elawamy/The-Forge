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
exports.PS_SEQUENCE = exports.FRONTEND_SEQUENCE = exports.FOUNDATION_SEQUENCE = void 0;
exports.getSuperTrack = getSuperTrack;
exports.buildRoadmap = buildRoadmap;
const curriculum_1 = require("./curriculum");
const metadataGenerator_1 = require("./metadataGenerator");
// ─── SuperTrack Sequences ──────────────────────────────────────────────────────
exports.FOUNDATION_SEQUENCE = [
    ...curriculum_1.curriculumBlueprint.stages.filter(s => s.track === "data-structures").map(s => s.id),
    ...curriculum_1.curriculumBlueprint.stages.filter(s => s.track === "algorithms").map(s => s.id),
    ...curriculum_1.curriculumBlueprint.stages.filter(s => s.track === "databases").map(s => s.id),
    "frontend.computer-systems",
    "frontend.networking",
    "frontend.operating-systems",
    ...curriculum_1.curriculumBlueprint.stages.filter(s => s.track === "software-engineering").map(s => s.id),
    "frontend.system-design"
];
exports.FRONTEND_SEQUENCE = curriculum_1.curriculumBlueprint.stages
    .filter(s => s.track === "frontend" && s.id !== "frontend.system-design")
    .map(s => s.id);
exports.PS_SEQUENCE = curriculum_1.curriculumBlueprint.stages
    .filter(s => s.track === "problem-solving")
    .map(s => s.id);
function getSuperTrack(stageId) {
    if (exports.FOUNDATION_SEQUENCE.includes(stageId))
        return "foundation";
    if (exports.PS_SEQUENCE.includes(stageId))
        return "problem-solving";
    return "frontend";
}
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
// ─── Builder ──────────────────────────────────────────────────────────────────
function buildRoadmap() {
    const stages = [];
    for (const currStage of curriculum_1.curriculumBlueprint.stages) {
        const track = currStage.track;
        const superTrack = getSuperTrack(currStage.id);
        let sequence = [];
        if (superTrack === "foundation")
            sequence = exports.FOUNDATION_SEQUENCE;
        else if (superTrack === "frontend")
            sequence = exports.FRONTEND_SEQUENCE;
        else if (superTrack === "problem-solving")
            sequence = exports.PS_SEQUENCE;
        const seqIndex = sequence.indexOf(currStage.id);
        const isFirstStage = seqIndex === 0;
        const stagePrerequisites = seqIndex > 0 ? [sequence[seqIndex - 1]] : [];
        const stageStatus = isFirstStage ? "not-started" : "locked";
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
            track, // Keep original track as requested
            parentId: null,
            order: seqIndex + 1, // Order mapped sequentially for the SuperTrack
            status: stageStatus,
            estimatedHours: totalHours,
            actualHours: 0,
            completionPercentage: 0,
            prerequisites: stagePrerequisites,
            modules,
            ...{ version: curriculum_1.CURRICULUM_VERSION },
        };
        stages.push(stage);
    }
    return stages;
}
