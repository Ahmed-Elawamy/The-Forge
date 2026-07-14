import { storage } from "@/lib/services/storage";
import { AnalyticsService } from "@/lib/services/analytics";
import { getCompletedStudySessions, sumStudyHours } from "@/lib/services/studySessionMetrics";
import type { Achievement } from "@/types/shared";

// ─── Achievement Definitions ──────────────────────────────────────────────────

interface AchievementDef {
  id: string;
  title: string;
  condition: (context: AchievementContext) => boolean;
}

interface AchievementContext {
  totalSessions: number;
  totalHours: number;
  currentStreak: number;
  problemsSolved: number;
  projectsCompleted: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first-session",
    title: "أول جلسة دراسة",
    condition: (c) => c.totalSessions >= 1,
  },
  {
    id: "hours-10",
    title: "١٠ ساعات دراسة",
    condition: (c) => c.totalHours >= 10,
  },
  {
    id: "streak-7",
    title: "مواظبة لـ ٧ أيام",
    condition: (c) => c.currentStreak >= 7,
  },
  {
    id: "problems-100",
    title: "حل ١٠٠ مسألة",
    condition: (c) => c.problemsSolved >= 100,
  },
  {
    id: "first-project",
    title: "أول مشروع مكتمل",
    condition: (c) => c.projectsCompleted >= 1,
  },
];

// ─── Service ──────────────────────────────────────────────────────────────────

export const AchievementService = {
  /**
   * Called by other services (e.g. after a study session, after saving a project)
   * to evaluate if any new achievements have been unlocked.
   */
  async evaluateAchievements(): Promise<Achievement[]> {
    const [sessions, problems, projects, existingAchievements, consistency] = await Promise.all([
      storage.getStudySessions(),
      storage.getProblems(),
      storage.getProjects(),
      storage.getAchievements(),
      AnalyticsService.getConsistencyStats(),
    ]);

    const completedSessions = getCompletedStudySessions(sessions);
    const totalHours = sumStudyHours(completedSessions);
    const problemsSolved = problems.filter((p) => p.status === "solved").length;
    const projectsCompleted = projects.filter((p) => p.status === "completed").length;

    const context: AchievementContext = {
      totalSessions: completedSessions.length,
      totalHours,
      currentStreak: consistency.currentStreak,
      problemsSolved,
      projectsCompleted,
    };

    const existingIds = new Set(existingAchievements.map((a) => a.id));
    const newAchievements: Achievement[] = [];

    for (const def of ACHIEVEMENTS) {
      if (!existingIds.has(def.id) && def.condition(context)) {
        newAchievements.push({
          id: def.id,
          title: def.title,
          unlockedAt: new Date().toISOString(),
        });
      }
    }

    if (newAchievements.length > 0) {
      const updated = [...existingAchievements, ...newAchievements];
      await storage.saveAchievements(updated);
      // In a real app we might dispatch a toast notification here
    }

    return newAchievements;
  }
};
