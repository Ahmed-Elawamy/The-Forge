"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildDashboardSnapshot = buildDashboardSnapshot;
const progress_1 = require("@/features/roadmap/utils/progress");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const studySessionMetrics_1 = require("@/lib/services/studySessionMetrics");
const DAY_MS = 24 * 60 * 60 * 1000;
function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function isSameWeek(date, now) {
    const day = now.getDay();
    const weekStart = startOfDay(new Date(now.getTime() - day * DAY_MS));
    return date >= weekStart && date <= now;
}
function isSameMonth(date, now) {
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}
function getStreaks(sessions, now) {
    const studyDays = Array.from(new Set(sessions.map((session) => session.date))).sort();
    const daySet = new Set(studyDays);
    let currentStreak = 0;
    let cursor = startOfDay(now);
    while (daySet.has((0, studySessionMetrics_1.toLocalDateKey)(cursor))) {
        currentStreak += 1;
        cursor = new Date(cursor.getTime() - DAY_MS);
    }
    let longestStreak = 0;
    let running = 0;
    let previousTime = 0;
    studyDays.forEach((day) => {
        const time = new Date(`${day}T00:00:00`).getTime();
        running = previousTime && time - previousTime === DAY_MS ? running + 1 : 1;
        longestStreak = Math.max(longestStreak, running);
        previousTime = time;
    });
    return { currentStreak, longestStreak };
}
function weeklyActivity(sessions, now) {
    const labels = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const day = now.getDay();
    const weekStart = startOfDay(new Date(now.getTime() - day * DAY_MS));
    return labels.map((label, index) => {
        const date = new Date(weekStart.getTime() + index * DAY_MS);
        const hours = (0, studySessionMetrics_1.sumStudyHours)(sessions.filter((session) => session.date === (0, studySessionMetrics_1.toLocalDateKey)(date)));
        return { day: label, hours: Number(hours.toFixed(1)) };
    });
}
function buildDashboardSnapshot(params) {
    const now = params.now ?? new Date();
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(params.sessions);
    const todayKey = (0, studySessionMetrics_1.toLocalDateKey)(now);
    const weekSessions = completedSessions.filter((session) => isSameWeek(new Date(`${session.date}T00:00:00`), now));
    const monthSessions = completedSessions.filter((session) => isSameMonth(new Date(`${session.date}T00:00:00`), now));
    const roadmapProgress = (0, progress_1.getRoadmapProgress)(params.roadmap);
    const current = (0, progress_1.findCurrentLesson)(params.roadmap);
    const streaks = getStreaks(completedSessions, now);
    const mentorData = (0, roadmapEngine_1.getMentorInsight)(params.roadmap, completedSessions);
    const todayHours = Number((0, studySessionMetrics_1.sumStudyHours)(completedSessions.filter((session) => session.date === todayKey)).toFixed(1));
    const weekHours = Number((0, studySessionMetrics_1.sumStudyHours)(weekSessions).toFixed(1));
    const monthHours = Number((0, studySessionMetrics_1.sumStudyHours)(monthSessions).toFixed(1));
    const totalHours = Number((0, studySessionMetrics_1.sumStudyHours)(completedSessions).toFixed(1));
    const studiedDays = new Set(completedSessions.map((session) => session.date)).size;
    const activeWeeks = Math.max(1, Math.ceil(studiedDays / 7));
    return {
        currentStage: current?.stage.title ?? "الخطة",
        currentModule: current?.module.title ?? "ابدأ أول Module",
        currentLesson: current?.lesson.title ?? "ابدأ أول Lesson",
        currentStreak: streaks.currentStreak,
        longestStreak: streaks.longestStreak,
        studyHoursToday: todayHours,
        studyHoursThisWeek: weekHours,
        studyHoursThisMonth: monthHours,
        hoursStudied: totalHours,
        lessonsCompleted: roadmapProgress.completedLessons,
        modulesCompleted: params.roadmap.flatMap((stage) => stage.modules).filter((module) => module.status === "completed").length,
        problemsSolved: params.problems.filter((problem) => problem.status === "solved").length,
        projectsFinished: params.projects.filter((project) => project.status === "completed").length,
        mockInterviews: params.interviews.filter((interview) => Boolean(interview.completedAt)).length,
        averageDailyStudyTime: studiedDays > 0 ? Number((totalHours / studiedDays).toFixed(1)) : 0,
        averageWeeklyStudyTime: Number((totalHours / activeWeeks).toFixed(1)),
        overallProgress: roadmapProgress.overallCompletion,
        frontendProgress: roadmapProgress.frontendProgress.overallCompletion,
        dataStructuresProgress: roadmapProgress.dataStructuresProgress.overallCompletion,
        problemSolvingProgress: roadmapProgress.problemSolvingProgress.overallCompletion,
        softwareEngineeringProgress: roadmapProgress.softwareEngineeringProgress.overallCompletion,
        computerSystemsProgress: roadmapProgress.computerSystemsProgress.overallCompletion,
        databasesProgress: roadmapProgress.databasesProgress.overallCompletion,
        goals: {
            daily: { id: "daily", label: "اليوم", current: todayHours, target: params.goal.targetStudyHours, unit: "h" },
            weekly: { id: "weekly", label: "هذا الأسبوع", current: weekHours, target: params.goal.targetStudyHours * 7, unit: "h" },
            monthly: { id: "monthly", label: "هذا الشهر", current: monthHours, target: params.goal.targetStudyHours * 30, unit: "h" },
        },
        weeklyActivity: weeklyActivity(completedSessions, now),
        reviewsPending: params.roadmap.flatMap(stage => stage.modules.flatMap(module => module.lessons
            .filter(lesson => lesson.status === "needs-review")
            .map(lesson => ({
            id: lesson.id,
            title: lesson.title,
            stageTitle: stage.title,
            reviewIteration: lesson.reviewIteration,
        })))),
        mentorInsights: {
            whatToStudy: mentorData.mentorMessages.whatToStudy,
            why: mentorData.mentorMessages.why,
            whatCanWait: mentorData.mentorMessages.whatCanWait,
            blocking: mentorData.mentorMessages.blocking,
            nextLesson: mentorData.mentorMessages.nextLesson,
            todayAction: mentorData.mentorMessages.whatToStudy,
            tomorrowAction: mentorData.mentorMessages.whatCanWait,
            whyToday: mentorData.mentorMessages.why,
            estimatedCompletionDate: mentorData.estimatedCompletionDate
        }
    };
}
