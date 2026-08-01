"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCurrentFrontendLesson = getCurrentFrontendLesson;
exports.getCurrentAlgorithmsLesson = getCurrentAlgorithmsLesson;
exports.getCurrentDataStructuresLesson = getCurrentDataStructuresLesson;
exports.getCurrentProblemSolvingLesson = getCurrentProblemSolvingLesson;
exports.getTodayTasks = getTodayTasks;
exports.getActiveStudyTasks = getActiveStudyTasks;
exports.buildTodayMissionTasks = buildTodayMissionTasks;
exports.buildTodayMissionCards = buildTodayMissionCards;
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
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
const TRACK_ORDER = ["frontend", "algorithms", "data-structures", "problem-solving"];
const TRACK_LABELS = {
    frontend: "Frontend Engineering",
    algorithms: "Algorithms",
    "data-structures": "Data Structures",
    "problem-solving": "Problem Solving",
};
function findActiveWorkflowStep(lesson) {
    if (!lesson.workflow || lesson.workflow.length === 0) {
        return null;
    }
    return lesson.workflow.find((step) => step.status === "not-started") ?? null;
}
function getCurrentLessonForTrack(roadmap, track) {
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
function getCurrentFrontendLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "frontend");
}
function getCurrentAlgorithmsLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "algorithms");
}
function getCurrentDataStructuresLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "data-structures");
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
        getCurrentAlgorithmsLesson(roadmap),
        getCurrentDataStructuresLesson(roadmap),
        getCurrentProblemSolvingLesson(roadmap),
    ].filter((lesson) => Boolean(lesson));
    for (const item of lessons) {
        const activeStep = findActiveWorkflowStep(item.lesson);
        const task = {
            id: `task:${item.stage.track}:${item.lesson.id}`,
            title: cleanLessonTitle(item.lesson.title),
            category: activeStep ? getStepCategory(activeStep.id) : "study",
            isDone: false,
            track: item.stage.track,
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
function getTrackProgress(progress, track) {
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
function buildTodayMissionCards(roadmap) {
    const progress = (0, roadmapEngine_1.getRoadmapProgress)(roadmap);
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
