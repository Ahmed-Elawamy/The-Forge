export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  delta?: string;
  deltaTrend?: "up" | "down" | "flat";
  icon: string;
}

export interface GoalProgress {
  id: string;
  label: string;
  current: number;
  target: number;
  unit: string;
}

export interface DashboardSnapshot {
  currentStage: string;
  currentModule: string;
  currentLesson: string;
  currentStreak: number;
  longestStreak: number;
  studyHoursToday: number;
  studyHoursThisWeek: number;
  studyHoursThisMonth: number;
  hoursStudied: number;
  lessonsCompleted: number;
  modulesCompleted: number;
  problemsSolved: number;
  projectsFinished: number;
  mockInterviews: number;
  averageDailyStudyTime: number;
  averageWeeklyStudyTime: number;
  overallProgress: number;
  frontendProgress: number;
  dataStructuresProgress: number;
  problemSolvingProgress: number;
  softwareEngineeringProgress: number;
  computerSystemsProgress: number;
  databasesProgress: number;
  goals: {
    daily: GoalProgress;
    weekly: GoalProgress;
    monthly: GoalProgress;
  };
  weeklyActivity: { day: string; hours: number }[];
  reviewsPending: {
    id: string;
    title: string;
    stageTitle: string;
    reviewIteration: number;
    reviewDate?: string;
  }[];
  mentorInsights: {
    whatToStudy: string;
    why: string;
    whatCanWait: string;
    blocking: string;
    nextLesson: string;
    todayAction: string;
    tomorrowAction: string;
    whyToday: string;
    estimatedCompletionDate: string;
  };
}
