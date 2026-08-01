"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateWeeklyPlan = generateWeeklyPlan;
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const daily_1 = require("./daily");
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/**
 * Calculates a projection of the upcoming week.
 * Also determines if the user is in Recovery Mode due to missed days.
 */
function generateWeeklyPlan(roadmap, sessions, availableDailyHours = 3, energyLevel = "Normal") {
    // 1. Detect Recovery Mode
    let isRecovery = false;
    const today = new Date((0, roadmapEngine_1.getTodayDateStr)() + "T12:00:00");
    if (sessions.length > 0) {
        const sortedSessions = [...sessions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const lastSession = sortedSessions[0];
        if (lastSession) {
            const lastSessionDate = new Date(lastSession.date + "T12:00:00");
            const diffTime = Math.abs(today.getTime() - lastSessionDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays >= 2) {
                isRecovery = true;
            }
        }
    }
    // If in recovery, energy level is strictly treated as Low for the first few days
    const effectiveEnergy = isRecovery ? "Low" : energyLevel;
    // 2. Project the next 7 days
    const weeklyPlan = { days: [] };
    // We simulate advancing the roadmap to show the user what they will study.
    // We deep clone the roadmap so we don't mutate the real state.
    let virtualRoadmap = JSON.parse(JSON.stringify(roadmap));
    let currentDateStr = (0, roadmapEngine_1.getTodayDateStr)();
    for (let i = 0; i < 7; i++) {
        const dateObj = new Date(currentDateStr + "T12:00:00");
        const dayName = DAY_NAMES[dateObj.getDay()] ?? "Sunday";
        const dailyTasks = (0, daily_1.getTodayTasks)(virtualRoadmap);
        weeklyPlan.days.push({
            date: currentDateStr,
            dayName,
            tasks: dailyTasks,
            isRecovery: isRecovery && i < 3 // First 3 days act as recovery
        });
        // Simulate completing all tasks for the day to project tomorrow
        for (const task of dailyTasks) {
            if (task.lessonId && task.actionId) {
                virtualRoadmap = (0, roadmapEngine_1.completeWorkflowStep)(virtualRoadmap, task.lessonId, task.actionId, sessions, currentDateStr);
            }
        }
        // Recalculate roadmap after virtual completions
        virtualRoadmap = (0, roadmapEngine_1.recalculateRoadmap)(virtualRoadmap, sessions, currentDateStr);
        // Advance to tomorrow
        currentDateStr = (0, roadmapEngine_1.addDaysToDate)(currentDateStr, 1);
    }
    return weeklyPlan;
}
