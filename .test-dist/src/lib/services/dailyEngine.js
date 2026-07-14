"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DailyEngine = void 0;
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const daily_1 = require("@/lib/services/daily");
const appEvents_1 = require("@/lib/services/appEvents");
const storage_1 = require("@/lib/services/storage");
const DEFAULT_GOAL = {
    id: "daily",
    targetStudyHours: daily_1.DEFAULT_DAILY_HOURS,
    targetLessons: 1,
    targetProblems: 2,
};
const RELEVANT_KEYS = new Set(["roadmap", "study-sessions", "goals", "daily-schedule"]);
function getDefaultSnapshot() {
    return {
        plan: {
            date: (0, roadmapEngine_1.getTodayDateStr)(),
            tasks: [],
            estimatedTotalMinutes: 0,
        },
        missionCards: [],
        todayTasks: [],
        completedTaskIds: [],
        budgetMinutes: daily_1.DEFAULT_DAILY_HOURS * 60,
        spentBudgetMinutes: 0,
        remainingBudgetMinutes: daily_1.DEFAULT_DAILY_HOURS * 60,
        hasOverflowTasks: false,
        hydrated: false,
        lastGeneratedAt: null,
    };
}
function clonePlan(plan) {
    return {
        ...plan,
        tasks: plan.tasks.map((task) => ({ ...task })),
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
function isPastMissionDate(scheduleDate, todayStr) {
    return scheduleDate < todayStr;
}
function getTaskMinutesFromId(taskId) {
    if (taskId.startsWith("review:") || taskId.startsWith("review-")) {
        return (0, daily_1.getPlannedTaskMinutes)("review");
    }
    if (!taskId.startsWith("task:")) {
        return 0;
    }
    const [, , , stepId] = taskId.split(":");
    switch (stepId) {
        case "study":
            return (0, daily_1.getPlannedTaskMinutes)("study");
        case "exercises":
            return (0, daily_1.getPlannedTaskMinutes)("exercises");
        case "problem-solving":
            return (0, daily_1.getPlannedTaskMinutes)("problem-solving");
        case "mini-project":
            return (0, daily_1.getPlannedTaskMinutes)("mini-project");
        case "review":
            return (0, daily_1.getPlannedTaskMinutes)("review");
        case "mock-interview":
            return (0, daily_1.getPlannedTaskMinutes)("mock-interview");
        default:
            return 0;
    }
}
function createSnapshot(context, schedule) {
    const budgetMinutes = Math.max(1, context.goal.targetStudyHours * 60 || daily_1.DEFAULT_DAILY_HOURS * 60);
    const activeTasks = (0, daily_1.getActiveStudyTasks)(context.roadmap);
    const todayTasks = activeTasks.filter(t => schedule.taskIds.includes(t.id));
    const completedTaskIds = schedule.taskIds.filter(id => !activeTasks.some(t => t.id === id));
    const spentBudgetMinutes = completedTaskIds.reduce((total, taskId) => total + getTaskMinutesFromId(taskId), 0);
    const remainingBudgetMinutes = Math.max(0, budgetMinutes - spentBudgetMinutes);
    const plan = (0, daily_1.generateDailyPlan)(context.roadmap, remainingBudgetMinutes / 60, "Normal", [], completedTaskIds);
    plan.date = schedule.date;
    const missionCards = (0, daily_1.buildTodayMissionCards)(context.roadmap);
    const hasOverflowTasks = remainingBudgetMinutes > 0 && plan.estimatedTotalMinutes >= remainingBudgetMinutes;
    return {
        plan,
        missionCards,
        todayTasks,
        completedTaskIds,
        budgetMinutes,
        spentBudgetMinutes,
        remainingBudgetMinutes,
        hasOverflowTasks,
        hydrated: true,
        lastGeneratedAt: schedule.generatedAt,
    };
}
function getSnapshotKey(snapshot) {
    return JSON.stringify({
        date: snapshot.plan.date,
        estimatedTotalMinutes: snapshot.plan.estimatedTotalMinutes,
        taskIds: snapshot.plan.tasks.map((task) => task.id),
        taskDone: snapshot.plan.tasks.map((task) => task.isDone),
        todayTaskIds: snapshot.todayTasks.map((task) => task.id),
        completedTaskIds: snapshot.completedTaskIds,
        budgetMinutes: snapshot.budgetMinutes,
        spentBudgetMinutes: snapshot.spentBudgetMinutes,
        remainingBudgetMinutes: snapshot.remainingBudgetMinutes,
        hasOverflowTasks: snapshot.hasOverflowTasks,
        missionCardIds: snapshot.missionCards.map((card) => card.track),
        missionProgress: snapshot.missionCards.map((card) => card.progress),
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
    const [storedRoadmap, sessions, goal, schedule] = await Promise.all([
        storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap),
        storage_1.storage.getStudySessions(),
        storage_1.storage.getGoals(),
        storage_1.storage.getDailyScheduleState(),
    ]);
    const refreshedRoadmap = buildContext(storedRoadmap, sessions, goal ?? DEFAULT_GOAL, todayStr).roadmap;
    const activeTasks = (0, daily_1.getActiveStudyTasks)(refreshedRoadmap);
    if ((schedule.taskIds.length === 0 || isPastMissionDate(schedule.date, todayStr)) && activeTasks.length > 0) {
        const nextSchedule = {
            date: todayStr,
            generatedAt: Date.now(),
            taskIds: activeTasks.map(t => t.id),
        };
        await storage_1.storage.saveDailyScheduleState(nextSchedule, { sourceId: storage_1.DAILY_ENGINE_SOURCE_ID });
        return {
            context: { roadmap: refreshedRoadmap, sessions, goal: goal ?? DEFAULT_GOAL, todayStr },
            schedule: nextSchedule,
        };
    }
    return {
        context: { roadmap: refreshedRoadmap, sessions, goal: goal ?? DEFAULT_GOAL, todayStr },
        schedule,
    };
}
async function regenerate(todayStr = (0, roadmapEngine_1.getTodayDateStr)()) {
    const { context, schedule } = await loadContext(todayStr);
    const nextState = createSnapshot(context, schedule);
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
            if (sourceId === storage_1.DAILY_ENGINE_SOURCE_ID)
                return;
            if (!RELEVANT_KEYS.has(key))
                return;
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
        await regenerate(todayStr);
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
    async generateTodayPlan() {
        await hydrate();
        return clonePlan(state.plan);
    },
    async sync() {
        await hydrate();
        await regenerate();
    },
    async generateNextBatch() {
        await hydrate();
        const [roadmap, sessions] = await Promise.all([
            storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap),
            storage_1.storage.getStudySessions(),
        ]);
        const todayStr = (0, roadmapEngine_1.getTodayDateStr)();
        const refreshedRoadmap = (0, roadmapEngine_1.recalculateRoadmap)(roadmap, sessions, todayStr);
        const nextTasks = (0, daily_1.getActiveStudyTasks)(refreshedRoadmap);
        const nextDate = (0, roadmapEngine_1.addDaysToDate)(todayStr, 1);
        const nextSchedule = {
            date: nextDate,
            generatedAt: Date.now(),
            taskIds: nextTasks.map(t => t.id),
        };
        await storage_1.storage.saveDailyScheduleState(nextSchedule, { sourceId: storage_1.DAILY_ENGINE_SOURCE_ID });
        await regenerate(todayStr);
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
