import { getRoadmapProgress, findCurrentLesson } from "@/features/roadmap/utils/progress";
import type { DashboardSnapshot } from "@/features/dashboard/types";
import type { MockInterview, Problem, Project, Stage, StudyGoal, StudySession } from "@/types/shared";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function sameDay(left: Date, right: Date) {
  return startOfDay(left).getTime() === startOfDay(right).getTime();
}

function isSameWeek(date: Date, now: Date) {
  const day = now.getDay();
  const weekStart = startOfDay(new Date(now.getTime() - day * DAY_MS));
  return date >= weekStart && date <= now;
}

function isSameMonth(date: Date, now: Date) {
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function hoursFromSessions(sessions: StudySession[]) {
  return sessions.reduce((total, session) => total + session.durationMinutes / 60, 0);
}

function getStreaks(sessions: StudySession[], now: Date) {
  const studyDays = Array.from(new Set(sessions.map((session) => session.date))).sort();
  const daySet = new Set(studyDays);
  let currentStreak = 0;
  let cursor = startOfDay(now);

  while (daySet.has(cursor.toISOString().slice(0, 10))) {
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

function weeklyActivity(sessions: StudySession[], now: Date) {
  const labels = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const day = now.getDay();
  const weekStart = startOfDay(new Date(now.getTime() - day * DAY_MS));

  return labels.map((label, index) => {
    const date = new Date(weekStart.getTime() + index * DAY_MS);
    const hours = hoursFromSessions(sessions.filter((session) => sameDay(new Date(session.startTime), date)));
    return { day: label, hours: Number(hours.toFixed(1)) };
  });
}

export function buildDashboardSnapshot(params: {
  sessions: StudySession[];
  roadmap: Stage[];
  goal: StudyGoal;
  projects: Project[];
  problems: Problem[];
  interviews: MockInterview[];
  now?: Date;
}): DashboardSnapshot {
  const now = params.now ?? new Date();
  const todaySessions = params.sessions.filter((session) => sameDay(new Date(session.startTime), now));
  const weekSessions = params.sessions.filter((session) => isSameWeek(new Date(session.startTime), now));
  const monthSessions = params.sessions.filter((session) => isSameMonth(new Date(session.startTime), now));
  const roadmapProgress = getRoadmapProgress(params.roadmap);
  const current = findCurrentLesson(params.roadmap);
  const streaks = getStreaks(params.sessions, now);

  const todayHours = Number(hoursFromSessions(todaySessions).toFixed(1));
  const weekHours = Number(hoursFromSessions(weekSessions).toFixed(1));
  const monthHours = Number(hoursFromSessions(monthSessions).toFixed(1));
  const totalHours = Number(hoursFromSessions(params.sessions).toFixed(1));
  const studiedDays = new Set(params.sessions.map((session) => session.date)).size;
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
    goals: {
      daily: { id: "daily", label: "اليوم", current: todayHours, target: params.goal.targetStudyHours, unit: "h" },
      weekly: { id: "weekly", label: "هذا الأسبوع", current: weekHours, target: params.goal.targetStudyHours * 7, unit: "h" },
      monthly: { id: "monthly", label: "هذا الشهر", current: monthHours, target: params.goal.targetStudyHours * 30, unit: "h" },
    },
    weeklyActivity: weeklyActivity(params.sessions, now),
    reviewsPending: params.roadmap.flatMap(stage =>
      stage.modules.flatMap(module =>
        module.lessons
          .filter(lesson => lesson.status === "needs-review")
          .map(lesson => ({
            id: lesson.id,
            title: lesson.title,
            stageTitle: stage.title,
            reviewIteration: lesson.reviewIteration,
            reviewDate: lesson.reviewDate
          }))
      )
    )
  };
}
