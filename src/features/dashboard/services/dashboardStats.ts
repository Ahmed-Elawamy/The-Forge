import { getRoadmapProgress, findCurrentLesson } from "@/features/roadmap/utils/progress";
import { getMentorInsight } from "@/features/roadmap/utils/roadmapEngine";
import { getCompletedStudySessions, sumStudyHours, toLocalDateKey } from "@/lib/services/studySessionMetrics";
import type { DashboardSnapshot } from "@/features/dashboard/types";
import type { MockInterview, Problem, Project, Stage, StudyGoal, StudySession } from "@/types/shared";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameWeek(date: Date, now: Date) {
  const day = now.getDay();
  const weekStart = startOfDay(new Date(now.getTime() - day * DAY_MS));
  return date >= weekStart && date <= now;
}

function isSameMonth(date: Date, now: Date) {
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
}

function getStreaks(sessions: StudySession[], now: Date) {
  const studyDays = Array.from(new Set(sessions.map((session) => session.date))).sort();
  const daySet = new Set(studyDays);
  let currentStreak = 0;
  let cursor = startOfDay(now);

  while (daySet.has(toLocalDateKey(cursor))) {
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
    const hours = sumStudyHours(sessions.filter((session) => session.date === toLocalDateKey(date)));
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
  const completedSessions = getCompletedStudySessions(params.sessions);
  const todayKey = toLocalDateKey(now);
  const weekSessions = completedSessions.filter((session) => isSameWeek(new Date(`${session.date}T00:00:00`), now));
  const monthSessions = completedSessions.filter((session) => isSameMonth(new Date(`${session.date}T00:00:00`), now));
  const roadmapProgress = getRoadmapProgress(params.roadmap);
  const current = findCurrentLesson(params.roadmap);
  const streaks = getStreaks(completedSessions, now);
  const mentorData = getMentorInsight(params.roadmap, completedSessions);

  const todayHours = Number(sumStudyHours(completedSessions.filter((session) => session.date === todayKey)).toFixed(1));
  const weekHours = Number(sumStudyHours(weekSessions).toFixed(1));
  const monthHours = Number(sumStudyHours(monthSessions).toFixed(1));
  const totalHours = Number(sumStudyHours(completedSessions).toFixed(1));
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
    reviewsPending: params.roadmap.flatMap(stage =>
      stage.modules.flatMap(module =>
        module.lessons
          .filter(lesson => lesson.status === "needs-review")
          .map(lesson => ({
            id: lesson.id,
            title: lesson.title,
            stageTitle: stage.title,
            reviewIteration: lesson.reviewIteration,
          }))
      )
    ),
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
