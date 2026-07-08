import { storage } from "@/lib/services/storage";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { buildDashboardSnapshot } from "@/features/dashboard/services/dashboardStats";
import {
  buildHeatmapData,
  buildWeeklyBuckets,
  buildMonthlyAnalytics,
  buildLearningVelocity,
  buildConsistencyStats,
} from "@/features/statistics/services/analyticsStats";
import type { DashboardSnapshot } from "@/features/dashboard/types";
import type {
  ConsistencyStats,
  HeatmapDay,
  HeatmapRange,
  LearningVelocity,
  MonthlyAnalytics,
  WeeklyBucket,
} from "@/features/statistics/types";

export const AnalyticsService = {
  async getDashboardSnapshot(now = new Date()): Promise<DashboardSnapshot> {
    const [sessions, roadmap, goal, projects, problems, interviews] = await Promise.all([
      storage.getStudySessions(),
      storage.getRoadmap(defaultRoadmap),
      storage.getGoals(),
      storage.getProjects(),
      storage.getProblems(),
      storage.getMockInterviews(),
    ]);

    return buildDashboardSnapshot({
      sessions,
      roadmap,
      goal,
      projects,
      problems,
      interviews,
      now,
    });
  },

  async getHeatmapData(range: HeatmapRange, now = new Date()): Promise<HeatmapDay[]> {
    const sessions = await storage.getStudySessions();
    return buildHeatmapData(sessions, range, now);
  },

  async getWeeklyBuckets(numWeeks = 8, now = new Date()): Promise<WeeklyBucket[]> {
    const [sessions, problems] = await Promise.all([
      storage.getStudySessions(),
      storage.getProblems(),
    ]);
    return buildWeeklyBuckets(sessions, problems, numWeeks, now);
  },

  async getMonthlyAnalytics(now = new Date()): Promise<MonthlyAnalytics> {
    const sessions = await storage.getStudySessions();
    return buildMonthlyAnalytics(sessions, now);
  },

  async getLearningVelocity(now = new Date()): Promise<LearningVelocity> {
    const [sessions, roadmap] = await Promise.all([
      storage.getStudySessions(),
      storage.getRoadmap(defaultRoadmap),
    ]);
    return buildLearningVelocity(sessions, roadmap, now);
  },

  async getConsistencyStats(now = new Date()): Promise<ConsistencyStats> {
    const sessions = await storage.getStudySessions();
    return buildConsistencyStats(sessions, now);
  },
};
