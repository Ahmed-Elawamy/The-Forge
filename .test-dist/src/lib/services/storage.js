"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.storage = exports.DAILY_ENGINE_SOURCE_ID = exports.storageKeys = void 0;
const dataProvider_1 = require("@/lib/repositories/dataProvider");
const studySessionLifecycle_1 = require("@/lib/services/studySessionLifecycle");
exports.storageKeys = {
    studySessions: "study-sessions",
    goals: "study-goals",
    projects: "projects",
    problems: "problems",
    mockInterviews: "mock-interviews",
    achievements: "achievements",
    notes: "notes",
    settings: "settings",
    roadmap: "roadmap",
    skills: "skills",
    interviewPrep: "interview-prep",
    lastLessonId: "last-lesson-id",
    dailySchedule: "daily-schedule",
    pomodoroEngine: "pomodoro-engine",
    pomodoroWidgetPrefs: "pomodoro-widget-prefs",
};
exports.DAILY_ENGINE_SOURCE_ID = "daily-engine";
const defaultGoal = {
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
};
const defaultSettings = {
    dailyReminderEnabled: true,
    theme: "dark",
    locale: "ar",
};
function getTodayDateStr() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
function defaultDailyScheduleState() {
    return {
        date: getTodayDateStr(),
        generatedAt: Date.now(),
        taskIds: [],
    };
}
function normalizeDailyScheduleState(state) {
    return {
        date: state.date,
        generatedAt: state.generatedAt || Date.now(),
        taskIds: Array.isArray(state.taskIds) ? state.taskIds : [],
    };
}
exports.storage = {
    getStudySessions: () => dataProvider_1.dataProvider.get(exports.storageKeys.studySessions, []),
    saveStudySessions: (sessions) => dataProvider_1.dataProvider.set(exports.storageKeys.studySessions, (0, studySessionLifecycle_1.dedupeStudySessions)(sessions)),
    saveStudySession: async (session) => {
        const sessions = await exports.storage.getStudySessions();
        await exports.storage.saveStudySessions((0, studySessionLifecycle_1.appendStudySession)(sessions, session));
    },
    getGoals: () => dataProvider_1.dataProvider.get(exports.storageKeys.goals, defaultGoal),
    saveGoals: (goals) => dataProvider_1.dataProvider.set(exports.storageKeys.goals, goals),
    getProjects: () => dataProvider_1.dataProvider.get(exports.storageKeys.projects, []),
    saveProjects: (projects) => dataProvider_1.dataProvider.set(exports.storageKeys.projects, projects),
    getProblems: () => dataProvider_1.dataProvider.get(exports.storageKeys.problems, []),
    saveProblems: (problems) => dataProvider_1.dataProvider.set(exports.storageKeys.problems, problems),
    getMockInterviews: () => dataProvider_1.dataProvider.get(exports.storageKeys.mockInterviews, []),
    saveMockInterviews: (interviews) => dataProvider_1.dataProvider.set(exports.storageKeys.mockInterviews, interviews),
    getAchievements: () => dataProvider_1.dataProvider.get(exports.storageKeys.achievements, []),
    saveAchievements: (achievements) => dataProvider_1.dataProvider.set(exports.storageKeys.achievements, achievements),
    getNotes: () => dataProvider_1.dataProvider.get(exports.storageKeys.notes, []),
    saveNotes: (notes) => dataProvider_1.dataProvider.set(exports.storageKeys.notes, notes),
    getSettings: () => dataProvider_1.dataProvider.get(exports.storageKeys.settings, defaultSettings),
    saveSettings: (settings) => dataProvider_1.dataProvider.set(exports.storageKeys.settings, settings),
    getRoadmap: (fallback) => dataProvider_1.dataProvider.get(exports.storageKeys.roadmap, fallback),
    saveRoadmap: (roadmap, options) => {
        return dataProvider_1.dataProvider.set(exports.storageKeys.roadmap, roadmap, options);
    },
    getSkills: () => dataProvider_1.dataProvider.get(exports.storageKeys.skills, []),
    saveSkills: (skills) => dataProvider_1.dataProvider.set(exports.storageKeys.skills, skills),
    getInterviewPrep: () => dataProvider_1.dataProvider.get(exports.storageKeys.interviewPrep, { weakAreas: "", companyNotes: "" }),
    saveInterviewPrep: (data) => dataProvider_1.dataProvider.set(exports.storageKeys.interviewPrep, data),
    getLastLessonId: () => dataProvider_1.dataProvider.get(exports.storageKeys.lastLessonId, null),
    saveLastLessonId: (id) => dataProvider_1.dataProvider.set(exports.storageKeys.lastLessonId, id),
    getDailyScheduleState: () => dataProvider_1.dataProvider.get(exports.storageKeys.dailySchedule, defaultDailyScheduleState()),
    saveDailyScheduleState: (state, options) => {
        return dataProvider_1.dataProvider.set(exports.storageKeys.dailySchedule, normalizeDailyScheduleState(state), options);
    },
    clearDailyScheduleState: (options) => dataProvider_1.dataProvider.remove(exports.storageKeys.dailySchedule, options),
    getPomodoroEngine: (fallback) => dataProvider_1.dataProvider.get(exports.storageKeys.pomodoroEngine, fallback),
    savePomodoroEngine: (state) => dataProvider_1.dataProvider.set(exports.storageKeys.pomodoroEngine, state),
    clearPomodoroEngine: () => dataProvider_1.dataProvider.remove(exports.storageKeys.pomodoroEngine),
    getPomodoroWidgetPreferences: (fallback) => dataProvider_1.dataProvider.get(exports.storageKeys.pomodoroWidgetPrefs, fallback),
    savePomodoroWidgetPreferences: (prefs) => dataProvider_1.dataProvider.set(exports.storageKeys.pomodoroWidgetPrefs, prefs),
};
