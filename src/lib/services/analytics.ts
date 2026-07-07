import { storage } from "@/lib/services/storage";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { buildDashboardSnapshot } from "@/features/dashboard/services/dashboardStats";
import type { DashboardSnapshot } from "@/features/dashboard/types";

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
  }
};
