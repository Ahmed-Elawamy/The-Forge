"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsService = void 0;
const storage_1 = require("@/lib/services/storage");
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const dashboardStats_1 = require("@/features/dashboard/services/dashboardStats");
const analyticsStats_1 = require("@/features/statistics/services/analyticsStats");
exports.AnalyticsService = {
    async getDashboardSnapshot(now = new Date()) {
        const [sessions, roadmap, goal, projects, problems, interviews] = await Promise.all([
            storage_1.storage.getStudySessions(),
            storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap),
            storage_1.storage.getGoals(),
            storage_1.storage.getProjects(),
            storage_1.storage.getProblems(),
            storage_1.storage.getMockInterviews(),
        ]);
        return (0, dashboardStats_1.buildDashboardSnapshot)({
            sessions,
            roadmap,
            goal,
            projects,
            problems,
            interviews,
            now,
        });
    },
    async getHeatmapData(range, now = new Date()) {
        const sessions = await storage_1.storage.getStudySessions();
        return (0, analyticsStats_1.buildHeatmapData)(sessions, range, now);
    },
    async getWeeklyBuckets(numWeeks = 8, now = new Date()) {
        const [sessions, problems] = await Promise.all([
            storage_1.storage.getStudySessions(),
            storage_1.storage.getProblems(),
        ]);
        return (0, analyticsStats_1.buildWeeklyBuckets)(sessions, problems, numWeeks, now);
    },
    async getMonthlyAnalytics(now = new Date()) {
        const sessions = await storage_1.storage.getStudySessions();
        return (0, analyticsStats_1.buildMonthlyAnalytics)(sessions, now);
    },
    async getLearningVelocity(now = new Date()) {
        const [sessions, roadmap] = await Promise.all([
            storage_1.storage.getStudySessions(),
            storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap),
        ]);
        return (0, analyticsStats_1.buildLearningVelocity)(sessions, roadmap, now);
    },
    async getConsistencyStats(now = new Date()) {
        const sessions = await storage_1.storage.getStudySessions();
        return (0, analyticsStats_1.buildConsistencyStats)(sessions, now);
    },
};
