"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentFrontendLesson = getCurrentFrontendLesson;
exports.getCurrentFoundationLesson = getCurrentFoundationLesson;
exports.getCurrentProblemSolvingLesson = getCurrentProblemSolvingLesson;
exports.getTodayTasks = getTodayTasks;
exports.getActiveStudyTasks = getActiveStudyTasks;
exports.buildTodayMissionTasks = buildTodayMissionTasks;
exports.buildTodayMissionCards = buildTodayMissionCards;
const roadmapBuilder_1 = require("@/features/roadmap/data/roadmapBuilder");
function getStepCategory(stepId) {
    if (stepId === "study")
        return "study";
    if (stepId === "mini-project")
        return "project";
    if (stepId === "review")
        return "review";
    return "practice"; // exercises, problem-solving, mock-interview
}
function cleanLessonTitle(title) {
    return title.replace(/\s*\(Target:\s*\d+\s+problems\)\s*$/, "");
}
const TRACK_ORDER = ["frontend", "foundation", "problem-solving"];
const TRACK_LABELS = {
    frontend: "Frontend Engineering",
    foundation: "Foundation / CS",
    "problem-solving": "Problem Solving",
};
function findActiveWorkflowStep(lesson) {
    if (!lesson.workflow || lesson.workflow.length === 0) {
        return null;
    }
    return lesson.workflow.find((step) => step.status === "not-started") ?? null;
}
function getCurrentLessonForTrack(roadmap, track) {
    const stages = roadmap.filter((stage) => (0, roadmapBuilder_1.getSuperTrack)(stage.id) === track);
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
function getCurrentFrontendLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "frontend");
}
function getCurrentFoundationLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "foundation");
}
function getCurrentProblemSolvingLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "problem-solving");
}
/**
 * Returns exactly one task per active track based on current roadmap state.
 * Each task represents the current lesson assignment for that track.
 * Completion is tracked separately by the daily plan store.
 */
function getTodayTasks(roadmap) {
    const tasks = [];
    const lessons = [
        getCurrentFrontendLesson(roadmap),
        getCurrentFoundationLesson(roadmap),
        getCurrentProblemSolvingLesson(roadmap),
    ].filter((lesson) => Boolean(lesson));
    for (const item of lessons) {
        const activeStep = findActiveWorkflowStep(item.lesson);
        const superTrack = (0, roadmapBuilder_1.getSuperTrack)(item.stage.id);
        const task = {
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
function getActiveStudyTasks(roadmap) {
    return getTodayTasks(roadmap);
}
function buildTodayMissionTasks(roadmap) {
    return getTodayTasks(roadmap);
}
function getSuperTrackProgress(roadmap, track) {
    const trackStages = roadmap.filter((s) => (0, roadmapBuilder_1.getSuperTrack)(s.id) === track);
    const trackLessons = trackStages.flatMap((s) => s.modules.flatMap((m) => m.lessons));
    const totalLessons = trackLessons.length;
    const completedLessons = trackLessons.filter((l) => l.status === "completed").length;
    const trackTotalHours = trackStages.reduce((sum, s) => sum + s.estimatedHours, 0);
    let overallCompletion = 0;
    if (trackTotalHours > 0) {
        overallCompletion = Math.round(trackStages.reduce((sum, s) => sum + s.completionPercentage * s.estimatedHours, 0) / trackTotalHours);
    }
    else {
        overallCompletion = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    }
    return { overallCompletion, completedLessons, totalLessons };
}
function buildTodayMissionCards(roadmap) {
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
