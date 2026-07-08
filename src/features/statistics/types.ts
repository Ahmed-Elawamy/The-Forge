// ─── Analytics types ──────────────────────────────────────────────────────────
// All analytics data is computed by pure functions in analyticsStats.ts
// and surfaced through AnalyticsService — never inside React components.

export type HeatmapRange = 30 | 90 | 365;

export interface HeatmapDay {
  date: string;          // "YYYY-MM-DD"
  minutes: number;       // total study minutes that day
  level: 0 | 1 | 2 | 3 | 4;  // intensity bucket (0 = none, 4 = max)
}

export interface WeeklyBucket {
  weekLabel: string;     // e.g. "أسبوع 1"
  weekStart: string;     // "YYYY-MM-DD"
  hours: number;
  sessions: number;
  lessonsCompleted: number;
  problemsSolved: number;
}

export interface MonthlyAnalytics {
  totalHours: number;
  avgDailyHours: number;
  bestDay: { date: string; hours: number } | null;
  worstDay: { date: string; hours: number } | null;  // worst among STUDY days
  longestSession: number;    // minutes
  shortestSession: number;   // minutes, among sessions that actually ran
  totalSessions: number;
}

export interface LearningVelocity {
  hoursPerWeek: number;       // rolling 4-week average
  lessonsPerWeek: number;     // based on completed lessons vs elapsed weeks
  completionRate: number;     // 0-100 %
  estimatedWeeksLeft: number; // 0 = done / Infinity = no data
}

export interface ConsistencyStats {
  currentStreak: number;
  longestStreak: number;
  totalStudyDays: number;
  missedDaysLast30: number;
  studyFrequency: number;     // avg days/week over the full history
}
