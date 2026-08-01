"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DailyEngine = void 0;
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const daily_1 = require("@/lib/services/daily");
const appEvents_1 = require("@/lib/services/appEvents");
const storage_1 = require("@/lib/services/storage");
// Simulate completing all current tasks to project tomorrow's state
function simulateTomorrow(roadmap, sessions, todayStr) {
    let virtualRoadmap = JSON.parse(JSON.stringify(roadmap));
    const todayTasks = (0, daily_1.getTodayTasks)(virtualRoadmap);
    // Complete all current tasks
    for (const task of todayTasks) {
        if (task.lessonId && task.actionId) {
            virtualRoadmap = (0, roadmapEngine_1.completeWorkflowStep)(virtualRoadmap, task.lessonId, task.actionId, sessions, todayStr);
        }
    }
    return (0, roadmapEngine_1.recalculateRoadmap)(virtualRoadmap, sessions, todayStr);
}
const DEFAULT_GOAL = {
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
};
const RELEVANT_KEYS = new Set(["roadmap", "study-sessions", "goals"]);
function getDefaultSnapshot() {
    return {
        missionCards: [],
        todayTasks: [],
        previewTomorrow: false,
        hydrated: false,
    };
}
function buildContext(roadmap, sessions, goal, todayStr) {
    const refreshedRoadmap = (0, roadmapEngine_1.recalculateRoadmap)(roadmap, sessions, todayStr);
    return {
        roadmap: refreshedRoadmap,
        sessions,
        goal,
        todayStr,
    };
}
function createSnapshot(context, previewTomorrow = false) {
    const roadmapToUse = previewTomorrow
        ? simulateTomorrow(context.roadmap, context.sessions, context.todayStr)
        : context.roadmap;
    const todayTasks = (0, daily_1.getTodayTasks)(roadmapToUse);
    const missionCards = (0, daily_1.buildTodayMissionCards)(roadmapToUse);
    const snapshot = {
        missionCards,
        todayTasks,
        previewTomorrow,
        hydrated: true,
    };
    return snapshot;
}
function getSnapshotKey(snapshot) {
    return JSON.stringify({
        todayTaskIds: snapshot.todayTasks.map((task) => task.id),
        missionCardIds: snapshot.missionCards.map((card) => card.track),
        missionProgress: snapshot.missionCards.map((card) => card.progress),
        previewTomorrow: snapshot.previewTomorrow,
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
async function loadContext(todayStr = (0, roadmapEngine_1.getTodayDateStr)()) {
    const [storedRoadmap, sessions, goal] = await Promise.all([
        storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap),
        storage_1.storage.getStudySessions(),
        storage_1.storage.getGoals(),
    ]);
    return buildContext(storedRoadmap, sessions, goal ?? DEFAULT_GOAL, todayStr);
}
async function regenerate(todayStr = (0, roadmapEngine_1.getTodayDateStr)(), previewTomorrow = false) {
    const context = await loadContext(todayStr);
    const nextState = createSnapshot(context, previewTomorrow);
    const nextKey = getSnapshotKey(nextState);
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
async function completeTask(task) {
    const runCompletion = async () => {
        await hydrate();
        if (!task.lessonId || !task.actionId) {
            return;
        }
        const storedRoadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
        const sessions = await storage_1.storage.getStudySessions();
        const todayStr = (0, roadmapEngine_1.getTodayDateStr)();
        const nextRoadmap = (0, roadmapEngine_1.completeWorkflowStep)(storedRoadmap, task.lessonId, task.actionId, sessions, todayStr);
        await storage_1.storage.saveRoadmap(nextRoadmap, { sourceId: storage_1.DAILY_ENGINE_SOURCE_ID });
        await regenerate(todayStr, state.previewTomorrow);
    };
    const currentRun = completionQueue.then(runCompletion, runCompletion);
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
    async togglePreviewTomorrow() {
        await hydrate();
        const nextPreview = !state.previewTomorrow;
        await regenerate((0, roadmapEngine_1.getTodayDateStr)(), nextPreview);
    },
    completeTask,
    async markTaskDone(task) {
        await completeTask(task);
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
