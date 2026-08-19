"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DailyEngine = void 0;
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const appEvents_1 = require("@/lib/services/appEvents");
const dailyPlanner_1 = require("@/lib/services/dailyPlanner");
const storage_1 = require("@/lib/services/storage");
const roadmapEngine_2 = require("@/features/roadmap/utils/roadmapEngine");
const RELEVANT_KEYS = new Set(["roadmap", "study-sessions", "today-plan"]);
function getDefaultSnapshot() {
    return {
        planningDate: (0, roadmapEngine_2.getTodayDateStr)(),
        todayTasks: [],
        hydrated: false,
        isAdvancing: false,
    };
}
function hasLegacyCompletedTaskIds(plan) {
    return Boolean(plan)
        && typeof plan === "object"
        && Array.isArray(plan.completedTaskIds)
        && !Array.isArray(plan.assignments);
}
function hasAssignments(plan) {
    return Boolean(plan)
        && typeof plan === "object"
        && Array.isArray(plan.assignments);
}
function findLessonInfoInRoadmap(roadmap, lessonId) {
    for (const stage of roadmap) {
        for (const module of stage.modules) {
            for (const lesson of module.lessons) {
                if (lesson.id === lessonId) {
                    return { lesson, stageTitle: stage.title };
                }
            }
        }
    }
    return null;
}
function buildTodayTasks(plan, roadmap) {
    return plan.assignments.map((assignment) => {
        const info = findLessonInfoInRoadmap(roadmap, assignment.lessonId);
        const title = info?.lesson.title ?? assignment.lessonId;
        const stageTitle = info?.stageTitle ?? "Unknown Stage";
        return {
            id: `daily:${assignment.track}:${assignment.lessonId}`,
            title,
            category: "study",
            isDone: assignment.completed,
            track: assignment.track,
            stageTitle,
            lessonId: assignment.lessonId,
        };
    });
}
function getSnapshotKey(snapshot) {
    return JSON.stringify({
        planningDate: snapshot.planningDate,
        taskIds: snapshot.todayTasks.map((task) => task.id),
        completed: snapshot.todayTasks.filter((task) => task.isDone).map((task) => task.id),
        isAdvancing: snapshot.isAdvancing,
    });
}
let state = getDefaultSnapshot();
let hydrationPromise = null;
let completionPromise = null;
let advancePromise = null;
const listeners = new Set();
let unsubscribeStorage = null;
let unsubscribeVisibility = null;
let lastSnapshotKey = getSnapshotKey(state);
function replaceState(nextState) {
    state = nextState;
    lastSnapshotKey = getSnapshotKey(nextState);
    for (const listener of listeners) {
        listener();
    }
}
function patchState(partialState) {
    replaceState({
        ...state,
        ...partialState,
    });
}
async function loadContext() {
    const [storedRoadmap, sessions, storedPlan] = await Promise.all([
        storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap),
        storage_1.storage.getStudySessions(),
        storage_1.storage.getTodayPlan(),
    ]);
    const roadmap = (0, roadmapEngine_1.recalculateRoadmap)(storedRoadmap, sessions);
    const rawPlan = storedPlan;
    let plan;
    if (hasAssignments(rawPlan) && rawPlan.assignments.length > 0) {
        plan = (0, dailyPlanner_1.normalizeDailyPlan)(rawPlan);
    }
    else if (hasLegacyCompletedTaskIds(rawPlan)) {
        const initialPlan = (0, dailyPlanner_1.buildInitialDailyPlan)(roadmap, rawPlan.planningDate ?? (0, roadmapEngine_2.getTodayDateStr)());
        const completedTaskIds = new Set(rawPlan.completedTaskIds);
        plan = (0, dailyPlanner_1.normalizeDailyPlan)({
            ...initialPlan,
            assignments: initialPlan.assignments.map((assignment) => ({
                ...assignment,
                completed: completedTaskIds.has(`daily:${assignment.track}:${assignment.lessonId}`)
                    || completedTaskIds.has(`task:${assignment.track}:${assignment.lessonId}`)
                    || completedTaskIds.has(assignment.lessonId),
            })),
        });
        await storage_1.storage.saveTodayPlan(plan, { sourceId: storage_1.DAILY_ENGINE_SOURCE_ID });
    }
    else {
        plan = (0, dailyPlanner_1.buildInitialDailyPlan)(roadmap, (0, roadmapEngine_2.getTodayDateStr)());
        await storage_1.storage.saveTodayPlan(plan, { sourceId: storage_1.DAILY_ENGINE_SOURCE_ID });
    }
    return {
        roadmap,
        sessions,
        plan,
    };
}
function createSnapshot(context, isAdvancing = state.isAdvancing) {
    return {
        planningDate: context.plan.planningDate,
        todayTasks: buildTodayTasks(context.plan, context.roadmap),
        hydrated: true,
        isAdvancing,
    };
}
async function regenerate() {
    const context = await loadContext();
    const nextState = createSnapshot(context);
    if (getSnapshotKey(nextState) !== lastSnapshotKey) {
        replaceState(nextState);
        return;
    }
    state = nextState;
}
function startSubscriptions() {
    if (typeof window === "undefined")
        return;
    if (!unsubscribeStorage) {
        unsubscribeStorage = (0, appEvents_1.subscribeStorageChanged)(({ key, sourceId }) => {
            if (sourceId === storage_1.DAILY_ENGINE_SOURCE_ID) {
                return;
            }
            if (!RELEVANT_KEYS.has(key)) {
                return;
            }
            void regenerate();
        });
    }
    if (!unsubscribeVisibility) {
        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                void regenerate();
            }
        };
        document.addEventListener("visibilitychange", onVisibilityChange);
        unsubscribeVisibility = () => document.removeEventListener("visibilitychange", onVisibilityChange);
    }
}
async function hydrate() {
    if (hydrationPromise)
        return hydrationPromise;
    hydrationPromise = (async () => {
        await regenerate();
        startSubscriptions();
    })();
    return hydrationPromise;
}
async function savePlan(nextPlan) {
    await storage_1.storage.saveTodayPlan(nextPlan, { sourceId: storage_1.DAILY_ENGINE_SOURCE_ID });
    await regenerate();
}
async function completeTask(task) {
    const runCompletion = async () => {
        await hydrate();
        if (!task.lessonId) {
            return;
        }
        const context = await loadContext();
        const targetAssignment = context.plan.assignments.find((assignment) => assignment.track === task.track && assignment.lessonId === task.lessonId);
        if (!targetAssignment || targetAssignment.completed) {
            return;
        }
        const nextPlan = {
            planningDate: context.plan.planningDate,
            assignments: context.plan.assignments.map((assignment) => assignment.track === task.track && assignment.lessonId === task.lessonId
                ? { ...assignment, completed: true }
                : assignment),
            version: context.plan.version ?? 1,
        };
        await savePlan(nextPlan);
    };
    if (completionPromise) {
        return completionPromise;
    }
    const currentRun = runCompletion().finally(() => {
        completionPromise = null;
    });
    completionPromise = currentRun;
    await currentRun;
}
async function advanceToTomorrow() {
    const runAdvance = async () => {
        await hydrate();
        if (state.isAdvancing) {
            return;
        }
        if (!state.todayTasks.every((task) => task.isDone)) {
            return;
        }
        patchState({ isAdvancing: true });
        try {
            const context = await loadContext();
            if (!context.plan.assignments.every((assignment) => assignment.completed)) {
                return;
            }
            const nextPlan = (0, dailyPlanner_1.advanceDailyPlan)(context.plan, context.roadmap);
            await savePlan(nextPlan);
        }
        finally {
            patchState({ isAdvancing: false });
        }
    };
    if (advancePromise) {
        return advancePromise;
    }
    advancePromise = runAdvance().finally(() => {
        advancePromise = null;
    });
    return advancePromise;
}
exports.DailyEngine = {
    async hydrate() {
        await hydrate();
    },
    getSnapshot() {
        return state;
    },
    subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },
    async sync() {
        await hydrate();
        await regenerate();
    },
    completeTask,
    async markTaskDone(task) {
        await completeTask(task);
    },
    async continueToTomorrow() {
        await advanceToTomorrow();
    },
    async reset() {
        if (unsubscribeStorage) {
            unsubscribeStorage();
            unsubscribeStorage = null;
        }
        if (unsubscribeVisibility) {
            unsubscribeVisibility();
            unsubscribeVisibility = null;
        }
        hydrationPromise = null;
        completionPromise = null;
        advancePromise = null;
        state = getDefaultSnapshot();
        lastSnapshotKey = getSnapshotKey(state);
    },
};
