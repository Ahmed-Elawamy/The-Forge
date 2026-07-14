"use strict";
/**
 * analyticsStats.ts
 *
 * Pure computation functions for all analytics views.
 * Every function takes plain data arrays and returns typed result objects.
 * No I/O, no React, no side-effects — easy to unit-test later.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildHeatmapData = buildHeatmapData;
exports.buildWeeklyBuckets = buildWeeklyBuckets;
exports.buildMonthlyAnalytics = buildMonthlyAnalytics;
exports.buildLearningVelocity = buildLearningVelocity;
exports.buildConsistencyStats = buildConsistencyStats;
const progress_1 = require("@/features/roadmap/utils/progress");
const studySessionMetrics_1 = require("@/lib/services/studySessionMetrics");
const DAY_MS = 24 * 60 * 60 * 1000;
// ─── Helpers ──────────────────────────────────────────────────────────────────
function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function addDays(date, n) {
    return new Date(date.getTime() + n * DAY_MS);
}
function toDateStr(date) {
    return (0, studySessionMetrics_1.toLocalDateKey)(date);
}
function minutesForDay(sessions, dateStr) {
    return sessions
        .filter((s) => s.date === dateStr && s.status === "completed")
        .reduce((sum, s) => sum + s.durationMinutes, 0);
}
function intensityLevel(minutes) {
    if (minutes === 0)
        return 0;
    if (minutes < 30)
        return 1;
    if (minutes < 60)
        return 2;
    if (minutes < 120)
        return 3;
    return 4;
}
// ─── Heatmap ──────────────────────────────────────────────────────────────────
function buildHeatmapData(sessions, range, now = new Date()) {
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
    const end = startOfDay(now);
    const start = startOfDay(addDays(now, -(range - 1)));
    const days = [];
    let cursor = start;
    while (cursor <= end) {
        const date = toDateStr(cursor);
        const minutes = minutesForDay(completedSessions, date);
        days.push({ date, minutes, level: intensityLevel(minutes) });
        cursor = addDays(cursor, 1);
    }
    return days;
}
// ─── Weekly Analytics ─────────────────────────────────────────────────────────
/**
 * Returns the last `numWeeks` full ISO weeks (Mon–Sun), most-recent last.
 */
function buildWeeklyBuckets(sessions, problems, numWeeks = 8, now = new Date()) {
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
    // Anchor to Monday of the current week
    const todayStart = startOfDay(now);
    const dayOfWeek = (todayStart.getDay() + 6) % 7; // Mon=0 … Sun=6
    const thisMonday = addDays(todayStart, -dayOfWeek);
    const buckets = [];
    for (let w = numWeeks - 1; w >= 0; w--) {
        const weekStart = addDays(thisMonday, -w * 7);
        const weekEnd = addDays(weekStart, 7); // exclusive
        const weekSessions = completedSessions.filter((s) => {
            const d = new Date(`${s.date}T00:00:00`);
            return d >= weekStart && d < weekEnd;
        });
        // Unique lessons completed this week
        const lessonSet = new Set(weekSessions
            .filter((s) => s.status === "completed")
            .map((s) => s.lessonId));
        // Problems solved this week (use solvedAt if available)
        const weekProblems = problems.filter((p) => {
            if (p.status !== "solved" || !p.solvedAt)
                return false;
            const d = new Date(p.solvedAt);
            return d >= weekStart && d < weekEnd;
        }).length;
        const hours = Number((weekSessions.reduce((sum, s) => sum + s.durationMinutes, 0) / 60).toFixed(1));
        const weekNum = numWeeks - w;
        buckets.push({
            weekLabel: `أسبوع ${weekNum}`,
            weekStart: toDateStr(weekStart),
            hours,
            sessions: weekSessions.length,
            lessonsCompleted: lessonSet.size,
            problemsSolved: weekProblems,
        });
    }
    return buckets;
}
// ─── Monthly Analytics ────────────────────────────────────────────────────────
function buildMonthlyAnalytics(sessions, now = new Date()) {
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
    const year = now.getFullYear();
    const month = now.getMonth();
    const monthSessions = completedSessions.filter((s) => {
        const d = new Date(`${s.date}T00:00:00`);
        return d.getFullYear() === year && d.getMonth() === month;
    });
    if (monthSessions.length === 0) {
        return {
            totalHours: 0,
            avgDailyHours: 0,
            bestDay: null,
            worstDay: null,
            longestSession: 0,
            shortestSession: 0,
            totalSessions: 0,
        };
    }
    const totalMinutes = monthSessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const totalHours = Number((totalMinutes / 60).toFixed(1));
    // Group by date
    const dayMap = {};
    for (const s of monthSessions) {
        dayMap[s.date] = (dayMap[s.date] ?? 0) + s.durationMinutes;
    }
    const dayEntries = Object.entries(dayMap).map(([date, minutes]) => ({
        date,
        hours: Number((minutes / 60).toFixed(1)),
    }));
    const bestDay = dayEntries.reduce((a, b) => (a.hours >= b.hours ? a : b));
    const worstDay = dayEntries.reduce((a, b) => (a.hours <= b.hours ? a : b));
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const avgDailyHours = Number((totalHours / daysInMonth).toFixed(2));
    const durations = monthSessions.map((s) => s.durationMinutes);
    const longestSession = Math.max(...durations);
    const shortestSession = Math.min(...durations);
    return {
        totalHours,
        avgDailyHours,
        bestDay,
        worstDay,
        longestSession,
        shortestSession,
        totalSessions: monthSessions.length,
    };
}
// ─── Learning Velocity ────────────────────────────────────────────────────────
function buildLearningVelocity(sessions, roadmap, now = new Date()) {
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
    const progress = (0, progress_1.getRoadmapProgress)(roadmap);
    const completionRate = progress.overallCompletion;
    // Rolling 4-week hours average
    const fourWeeksAgo = addDays(now, -28);
    const recentSessions = completedSessions.filter((s) => new Date(`${s.date}T00:00:00`) >= fourWeeksAgo);
    const recentHours = (0, studySessionMetrics_1.sumStudyHours)(recentSessions);
    const hoursPerWeek = Number((recentHours / 4).toFixed(1));
    // Lessons per week (total completed ÷ weeks since first session)
    const allDates = completedSessions.map((s) => s.date).sort();
    let lessonsPerWeek = 0;
    if (allDates.length > 0) {
        const firstDate = allDates[0];
        if (firstDate) {
            const firstDateTime = new Date(`${firstDate}T00:00:00`).getTime();
            const elapsedWeeks = Math.max(1, (now.getTime() - firstDateTime) / (7 * DAY_MS));
            lessonsPerWeek = Number((progress.completedLessons / elapsedWeeks).toFixed(1));
        }
    }
    // Estimated weeks left
    let estimatedWeeksLeft = 0;
    if (progress.remainingLessons > 0) {
        if (lessonsPerWeek <= 0) {
            estimatedWeeksLeft = Infinity;
        }
        else {
            estimatedWeeksLeft = Math.ceil(progress.remainingLessons / lessonsPerWeek);
        }
    }
    return { hoursPerWeek, lessonsPerWeek, completionRate, estimatedWeeksLeft };
}
// ─── Consistency ──────────────────────────────────────────────────────────────
function buildConsistencyStats(sessions, now = new Date()) {
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
    const studyDaySet = new Set(completedSessions.map((s) => s.date));
    const studyDays = Array.from(studyDaySet).sort();
    // Current streak (walk back from today)
    let currentStreak = 0;
    let cursor = startOfDay(now);
    while (studyDaySet.has(toDateStr(cursor))) {
        currentStreak++;
        cursor = addDays(cursor, -1);
    }
    // Longest streak
    let longestStreak = 0;
    let running = 0;
    let prevTime = 0;
    for (const day of studyDays) {
        const t = new Date(`${day}T00:00:00`).getTime();
        running = prevTime && t - prevTime === DAY_MS ? running + 1 : 1;
        longestStreak = Math.max(longestStreak, running);
        prevTime = t;
    }
    // Missed days in last 30
    const thirtyDaysAgo = startOfDay(addDays(now, -29));
    let missedDaysLast30 = 0;
    for (let d = thirtyDaysAgo; d <= startOfDay(now); d = addDays(d, 1)) {
        if (!studyDaySet.has(toDateStr(d)))
            missedDaysLast30++;
    }
    // Study frequency (days/week) over full history
    let studyFrequency = 0;
    if (studyDays.length > 0) {
        const firstDate = studyDays[0];
        if (firstDate) {
            const firstDateTime = new Date(`${firstDate}T00:00:00`).getTime();
            const elapsedWeeks = Math.max(1, (now.getTime() - firstDateTime) / (7 * DAY_MS));
            studyFrequency = Number((studyDays.length / elapsedWeeks).toFixed(1));
        }
    }
    return {
        currentStreak,
        longestStreak,
        totalStudyDays: studyDays.length,
        missedDaysLast30,
        studyFrequency,
    };
}
