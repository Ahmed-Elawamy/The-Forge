"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DailyEngine = void 0;
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const daily_1 = require("@/lib/services/daily");
const appEvents_1 = require("@/lib/services/appEvents");
const storage_1 = require("@/lib/services/storage");
const RELEVANT_KEYS = new Set(["roadmap", "study-sessions", "today-plan"]);
function getDefaultSnapshot() {
    return {
        planningDate: (0, roadmapEngine_1.getTodayDateStr)(),
        todayTasks: [],
        hydrated: false,
    };
}
function normalizePlan(plan) {
    if (!plan) {
        return {
            planningDate: (0, roadmapEngine_1.getTodayDateStr)(),
            completedTaskIds: [],
        };
    }
    return {
        planningDate: plan.planningDate || (0, roadmapEngine_1.getTodayDateStr)(),
        completedTaskIds: Array.isArray(plan.completedTaskIds) ? [...new Set(plan.completedTaskIds)] : [],
    };
}
function buildContext(roadmap, sessions, plan) {
    const refreshedRoadmap = (0, roadmapEngine_1.recalculateRoadmap)(roadmap, sessions, plan.planningDate);
    return {
        roadmap: refreshedRoadmap,
        plan,
    };
}
function createSnapshot(context) {
    const completedIds = new Set(context.plan.completedTaskIds);
    const todayTasks = (0, daily_1.getTodayTasks)(context.roadmap).map((task) => ({
        ...task,
        isDone: completedIds.has(task.id),
    }));
    return {
        planningDate: context.plan.planningDate,
        todayTasks,
        hydrated: true,
    };
}
function getSnapshotKey(snapshot) {
    return JSON.stringify({
        planningDate: snapshot.planningDate,
        taskIds: snapshot.todayTasks.map((task) => task.id),
        completed: snapshot.todayTasks.filter((task) => task.isDone).map((task) => task.id),
    });
}
let state = getDefaultSnapshot();
let hydrationPromise = null;
const listeners = new Set();
let unsubscribeStorage = null;
let unsubscribeVisibility = null;
let lastSnapshotKey = getSnapshotKey(state);
let completionQueue = Promise.resolve();
function replaceState(nextState) {
    state = nextState;
    lastSnapshotKey = getSnapshotKey(nextState);
    for (const listener of listeners) {
        listener();
    }
}
async function loadContext() {
    const [storedRoadmap, sessions, plan] = await Promise.all([
        storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap),
        storage_1.storage.getStudySessions(),
        storage_1.storage.getTodayPlan(),
    ]);
    return buildContext(storedRoadmap, sessions, normalizePlan(plan));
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
        if (!task.id) {
            return;
        }
        const currentPlan = normalizePlan(await storage_1.storage.getTodayPlan());
        if (currentPlan.completedTaskIds.includes(task.id)) {
            return;
        }
        const nextPlan = {
            planningDate: currentPlan.planningDate,
            completedTaskIds: [...currentPlan.completedTaskIds, task.id],
        };
        await savePlan(nextPlan);
    };
    const currentRun = completionQueue.then(runCompletion, runCompletion);
    completionQueue = currentRun.then(() => undefined, () => undefined);
    await currentRun;
}
async function advanceToTomorrow() {
    const runAdvance = async () => {
        await hydrate();
        if (!state.todayTasks.every((task) => task.isDone)) {
            return;
        }
        const currentPlan = normalizePlan(await storage_1.storage.getTodayPlan());
        const nextPlan = {
            planningDate: (0, roadmapEngine_1.addDaysToDate)(currentPlan.planningDate, 1),
            completedTaskIds: [],
        };
        await savePlan(nextPlan);
    };
    const currentRun = completionQueue.then(runAdvance, runAdvance);
    completionQueue = currentRun.then(() => undefined, () => undefined);
    await currentRun;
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
        completionQueue = Promise.resolve();
        state = getDefaultSnapshot();
        lastSnapshotKey = getSnapshotKey(state);
    },
};
