"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TodayPlanService = void 0;
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const daily_1 = require("@/lib/services/daily");
const storage_1 = require("@/lib/services/storage");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const DEFAULT_GOAL = {
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
};
function getCarryOverTasks(previousPlan, todayStr) {
    if (!previousPlan || previousPlan.date === todayStr)
        return [];
    return previousPlan.tasks.filter((task) => !task.isDone).map((task) => ({ ...task }));
}
async function buildAndPersistPlan(roadmap, goalHours, previousPlan, todayStr = (0, roadmapEngine_1.getTodayDateStr)()) {
    const carryOverTasks = getCarryOverTasks(previousPlan, todayStr);
    const nextPlan = (0, daily_1.generateDailyPlan)(roadmap, goalHours || daily_1.DEFAULT_DAILY_HOURS, "Normal", carryOverTasks);
    await storage_1.storage.saveDailyPlan(nextPlan);
    return nextPlan;
}
exports.TodayPlanService = {
    async loadTodayPlan(roadmap, todayStr = (0, roadmapEngine_1.getTodayDateStr)()) {
        const currentRoadmap = roadmap ?? await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
        const [storedPlan, goal] = await Promise.all([
            storage_1.storage.getDailyPlan(null),
            storage_1.storage.getGoals(),
        ]);
        if (storedPlan && storedPlan.date === todayStr) {
            return storedPlan;
        }
        return buildAndPersistPlan(currentRoadmap, goal?.targetStudyHours ?? DEFAULT_GOAL.targetStudyHours, storedPlan, todayStr);
    },
    async regenerateTodayPlan(roadmap, todayStr = (0, roadmapEngine_1.getTodayDateStr)()) {
        const currentRoadmap = roadmap ?? await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
        const [storedPlan, goal] = await Promise.all([
            storage_1.storage.getDailyPlan(null),
            storage_1.storage.getGoals(),
        ]);
        return buildAndPersistPlan(currentRoadmap, goal?.targetStudyHours ?? daily_1.DEFAULT_DAILY_HOURS, storedPlan, todayStr);
    },
    async updateTask(taskId, isDone) {
        const plan = await storage_1.storage.getDailyPlan(null);
        if (!plan)
            return null;
        const nextPlan = {
            ...plan,
            tasks: plan.tasks.map((task) => (task.id === taskId ? { ...task, isDone } : task)),
        };
        await storage_1.storage.saveDailyPlan(nextPlan);
        return nextPlan;
    },
    async markTaskDone(taskId) {
        return this.updateTask(taskId, true);
    },
    async clearTodayPlan() {
        await storage_1.storage.clearDailyPlan();
    },
};
