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
    const activeStep = lesson.workflow.find((step) => step.status !== "completed" && step.status !== "locked") ?? null;
    return activeStep;
}
function getCurrentLessonForTrack(roadmap, track) {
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
 * Returns exactly one task per track based on current roadmap state.
 * Each task represents the current active lesson and its active workflow step.
 * This is a read-only projection of the roadmap - no time-based scheduling.
 */
function getTodayTasks(roadmap) {
    const tasks = [];
    const frontendLesson = getCurrentFrontendLesson(roadmap);
    if (frontendLesson) {
        const activeStep = findActiveWorkflowStep(frontendLesson.lesson);
        if (activeStep) {
            const task = {
                id: `task:frontend:${frontendLesson.lesson.id}`,
                title: cleanLessonTitle(frontendLesson.lesson.title),
                category: getStepCategory(activeStep.id),
                isDone: frontendLesson.lesson.completionPercentage > 0,
                track: "frontend",
                lessonId: frontendLesson.lesson.id,
                actionId: activeStep.id,
            };
            tasks.push(task);
        }
    }
    const algorithmsLesson = getCurrentAlgorithmsLesson(roadmap);
    if (algorithmsLesson) {
        const activeStep = findActiveWorkflowStep(algorithmsLesson.lesson);
        if (activeStep) {
            const task = {
                id: `task:algorithms:${algorithmsLesson.lesson.id}`,
                title: cleanLessonTitle(algorithmsLesson.lesson.title),
                category: getStepCategory(activeStep.id),
                isDone: algorithmsLesson.lesson.completionPercentage > 0,
                track: "algorithms",
                lessonId: algorithmsLesson.lesson.id,
                actionId: activeStep.id,
            };
            tasks.push(task);
        }
    }
    const dataStructuresLesson = getCurrentDataStructuresLesson(roadmap);
    if (dataStructuresLesson) {
        const activeStep = findActiveWorkflowStep(dataStructuresLesson.lesson);
        if (activeStep) {
            const task = {
                id: `task:data-structures:${dataStructuresLesson.lesson.id}`,
                title: cleanLessonTitle(dataStructuresLesson.lesson.title),
                category: getStepCategory(activeStep.id),
                isDone: dataStructuresLesson.lesson.completionPercentage > 0,
                track: "data-structures",
                lessonId: dataStructuresLesson.lesson.id,
                actionId: activeStep.id,
            };
            tasks.push(task);
        }
    }
    const psLesson = getCurrentProblemSolvingLesson(roadmap);
    if (psLesson) {
        const activeStep = findActiveWorkflowStep(psLesson.lesson);
        if (activeStep) {
            const task = {
                id: `task:problem-solving:${psLesson.lesson.id}`,
                title: cleanLessonTitle(psLesson.lesson.title),
                category: getStepCategory(activeStep.id),
                isDone: psLesson.lesson.completionPercentage > 0,
                track: "problem-solving",
                lessonId: psLesson.lesson.id,
                actionId: activeStep.id,
            };
            tasks.push(task);
        }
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
