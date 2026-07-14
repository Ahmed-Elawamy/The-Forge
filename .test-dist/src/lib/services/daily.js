"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_DAILY_HOURS = void 0;
exports.getPlannedTaskMinutes = getPlannedTaskMinutes;
exports.getActiveStudyTasks = getActiveStudyTasks;
exports.buildTodayMissionTasks = buildTodayMissionTasks;
exports.getCurrentFrontendLesson = getCurrentFrontendLesson;
exports.getCurrentComputerScienceLesson = getCurrentComputerScienceLesson;
exports.getCurrentProblemSolvingLesson = getCurrentProblemSolvingLesson;
exports.buildTodayMissionCards = buildTodayMissionCards;
exports.buildMissionTasksByIds = buildMissionTasksByIds;
exports.generateDailyPlan = generateDailyPlan;
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
exports.DEFAULT_DAILY_HOURS = 3;
function getStepCategory(stepId) {
    if (stepId === "study")
        return "study";
    if (stepId === "mini-project")
        return "project";
    if (stepId === "review")
        return "review";
    return "practice"; // exercises, problem-solving, mock-interview
}
function getPlannedTaskMinutes(stepId) {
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
function cleanLessonTitle(title) {
    return title.replace(/\s*\(Target:\s*\d+\s+problems\)\s*$/, "");
}
const TRACK_ORDER = ["frontend", "computer-science", "problem-solving"];
const TRACK_LABELS = {
    frontend: "Frontend Engineering",
    "computer-science": "Computer Science",
    "problem-solving": "Problem Solving",
};
function findNextLessonForTrack(roadmap, track) {
    for (const stage of roadmap) {
        if (stage.track !== track)
            continue;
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
function findActiveWorkflowStep(lesson) {
    return lesson.workflow.find((step) => step.status === "not-started") ??
        lesson.workflow.find((step) => step.status !== "completed" && step.status !== "locked") ??
        null;
}
function collectTaskForTrack(roadmap, track) {
    const next = findNextLessonForTrack(roadmap, track);
    if (!next)
        return null;
    const activeStep = findActiveWorkflowStep(next.lesson);
    if (!activeStep) {
        return {
            id: `task:${track}:${next.lesson.id}:study`,
            title: cleanLessonTitle(next.lesson.title),
            category: "study",
            estimatedMinutes: getPlannedTaskMinutes("study"),
            isDone: false,
            track,
            lessonId: next.lesson.id,
            actionId: "study",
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
function collectDueReviews(roadmap) {
    return roadmap.flatMap((stage) => stage.modules.flatMap((module) => module.lessons
        .filter((lesson) => lesson.status === "needs-review")
        .map((lesson) => ({ stage, module, lesson })))).sort((a, b) => {
        const dateA = a.lesson.reviewDate ?? "";
        const dateB = b.lesson.reviewDate ?? "";
        if (dateA !== dateB)
            return dateA.localeCompare(dateB);
        if (a.stage.order !== b.stage.order)
            return a.stage.order - b.stage.order;
        if (a.module.order !== b.module.order)
            return a.module.order - b.module.order;
        return a.lesson.order - b.lesson.order;
    });
}
function collectActiveTasksForTrack(roadmap, track) {
    const tasks = [];
    for (const stage of roadmap) {
        if (stage.track !== track)
            continue;
        for (const mod of stage.modules) {
            for (const lesson of mod.lessons) {
                const activeStep = findActiveWorkflowStep(lesson);
                if (!activeStep)
                    continue;
                const taskMinutes = getPlannedTaskMinutes(activeStep.id);
                const titlePrefix = track === "frontend"
                    ? "Frontend"
                    : track === "computer-science"
                        ? "Computer Science"
                        : "Problem Solving";
                const taskTitle = track === "problem-solving" && activeStep.id === "problem-solving"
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
function collectPlannedTasks(roadmap) {
    const primaryTasks = TRACK_ORDER
        .map((track) => collectTaskForTrack(roadmap, track))
        .filter((task) => task !== null);
    const followUpTasks = TRACK_ORDER.flatMap((track) => collectActiveTasksForTrack(roadmap, track))
        .filter((task) => !primaryTasks.some((primary) => primary.id === task.id));
    const reviews = collectDueReviews(roadmap).map((review) => ({
        id: `review:${review.lesson.id}`,
        title: `Review: ${cleanLessonTitle(review.lesson.title)}`,
        category: "review",
        estimatedMinutes: getPlannedTaskMinutes("review"),
        isDone: false,
        track: review.stage.track,
        lessonId: review.lesson.id,
        actionId: "review",
    }));
    const seen = new Set();
    const orderedTasks = [];
    for (const task of [...primaryTasks, ...followUpTasks, ...reviews]) {
        if (seen.has(task.id))
            continue;
        seen.add(task.id);
        orderedTasks.push(task);
    }
    return orderedTasks;
}
function getActiveStudyTasks(roadmap) {
    const currentLessons = [
        getCurrentFrontendLesson(roadmap),
        getCurrentComputerScienceLesson(roadmap),
        getCurrentProblemSolvingLesson(roadmap),
    ];
    const tasks = currentLessons
        .map((current, index) => {
        if (!current)
            return null;
        const track = TRACK_ORDER[index];
        const activeStep = findActiveWorkflowStep(current.lesson) ?? { id: "study", label: "Study" };
        return {
            id: `task:${track}:${current.lesson.id}:${activeStep.id}`,
            title: cleanLessonTitle(current.lesson.title),
            category: activeStep.id === "study"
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
        .filter((task) => task !== null);
    return tasks;
}
function buildTodayMissionTasks(roadmap) {
    return getActiveStudyTasks(roadmap);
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
function getCurrentComputerScienceLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "computer-science");
}
function getCurrentProblemSolvingLesson(roadmap) {
    return getCurrentLessonForTrack(roadmap, "problem-solving");
}
function getTrackProgress(progress, track) {
    switch (track) {
        case "frontend":
            return progress.frontendProgress;
        case "computer-science":
            return progress.csProgress;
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
function buildMissionTasksByIds(roadmap, taskIds) {
    const catalog = collectPlannedTasks(roadmap);
    const taskMap = new Map(catalog.map((task) => [task.id, task]));
    return taskIds
        .map((taskId) => taskMap.get(taskId))
        .filter((task) => Boolean(task));
}
function generateDailyPlan(roadmap, availableHours = exports.DEFAULT_DAILY_HOURS, energyLevel = "Normal", carryOverTasks = [], completedTaskIds = []) {
    const MAX_MINUTES = availableHours * 60;
    const tasks = [];
    const seen = new Set();
    const completed = new Set(completedTaskIds);
    let scheduledMinutes = 0;
    const addTask = (task, ignoreBudget = false) => {
        if (seen.has(task.id))
            return true;
        if (completed.has(task.id))
            return true;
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
        date: (0, roadmapEngine_1.getTodayDateStr)(),
        tasks,
        estimatedTotalMinutes: scheduledMinutes
    };
}
