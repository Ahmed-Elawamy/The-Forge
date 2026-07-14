"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AchievementService = exports.ACHIEVEMENTS = void 0;
const storage_1 = require("@/lib/services/storage");
const analytics_1 = require("@/lib/services/analytics");
const studySessionMetrics_1 = require("@/lib/services/studySessionMetrics");
exports.ACHIEVEMENTS = [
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
exports.AchievementService = {
    /**
     * Called by other services (e.g. after a study session, after saving a project)
     * to evaluate if any new achievements have been unlocked.
     */
    async evaluateAchievements() {
        const [sessions, problems, projects, existingAchievements, consistency] = await Promise.all([
            storage_1.storage.getStudySessions(),
            storage_1.storage.getProblems(),
            storage_1.storage.getProjects(),
            storage_1.storage.getAchievements(),
            analytics_1.AnalyticsService.getConsistencyStats(),
        ]);
        const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
        const totalHours = (0, studySessionMetrics_1.sumStudyHours)(completedSessions);
        const problemsSolved = problems.filter((p) => p.status === "solved").length;
        const projectsCompleted = projects.filter((p) => p.status === "completed").length;
        const context = {
            totalSessions: completedSessions.length,
            totalHours,
            currentStreak: consistency.currentStreak,
            problemsSolved,
            projectsCompleted,
        };
        const existingIds = new Set(existingAchievements.map((a) => a.id));
        const newAchievements = [];
        for (const def of exports.ACHIEVEMENTS) {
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
            await storage_1.storage.saveAchievements(updated);
            // In a real app we might dispatch a toast notification here
        }
        return newAchievements;
    }
};
