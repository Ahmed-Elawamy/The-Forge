import { dataProvider } from "@/lib/repositories/dataProvider";
import { appendStudySession, dedupeStudySessions } from "@/lib/services/studySessionLifecycle";
import type {
  Achievement,
  DailyScheduleState,
  InterviewPrepData,
  MockInterview,
  Note,
  Problem,
  Project,
  Settings,
  SkillTopic,
  Stage,
  PomodoroEngineState,
  PomodoroWidgetPreferences,
  StudyGoal,
  StudySession,
} from "@/types/shared";

export const storageKeys = {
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
} as const;

export const DAILY_ENGINE_SOURCE_ID = "daily-engine";

const defaultGoal: StudyGoal = {
  id: "daily",
  targetStudyHours: 3,
  targetLessons: 1,
  targetProblems: 2,
};

const defaultSettings: Settings = {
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

function defaultDailyScheduleState(): DailyScheduleState {
  return {
    date: getTodayDateStr(),
    generatedAt: Date.now(),
    taskIds: [],
  };
}

function normalizeDailyScheduleState(state: DailyScheduleState): DailyScheduleState {
  return {
    date: state.date,
    generatedAt: state.generatedAt || Date.now(),
    taskIds: Array.isArray(state.taskIds) ? state.taskIds : [],
  };
}

export const storage = {
  getStudySessions: () => dataProvider.get<StudySession[]>(storageKeys.studySessions, []),
  saveStudySessions: (sessions: StudySession[]) => dataProvider.set(storageKeys.studySessions, dedupeStudySessions(sessions)),
  saveStudySession: async (session: StudySession) => {
    const sessions = await storage.getStudySessions();
    await storage.saveStudySessions(appendStudySession(sessions, session));
  },

  getGoals: () => dataProvider.get<StudyGoal>(storageKeys.goals, defaultGoal),
  saveGoals: (goals: StudyGoal) => dataProvider.set(storageKeys.goals, goals),

  getProjects: () => dataProvider.get<Project[]>(storageKeys.projects, []),
  saveProjects: (projects: Project[]) => dataProvider.set(storageKeys.projects, projects),

  getProblems: () => dataProvider.get<Problem[]>(storageKeys.problems, []),
  saveProblems: (problems: Problem[]) => dataProvider.set(storageKeys.problems, problems),

  getMockInterviews: () => dataProvider.get<MockInterview[]>(storageKeys.mockInterviews, []),
  saveMockInterviews: (interviews: MockInterview[]) => dataProvider.set(storageKeys.mockInterviews, interviews),

  getAchievements: () => dataProvider.get<Achievement[]>(storageKeys.achievements, []),
  saveAchievements: (achievements: Achievement[]) => dataProvider.set(storageKeys.achievements, achievements),

  getNotes: () => dataProvider.get<Note[]>(storageKeys.notes, []),
  saveNotes: (notes: Note[]) => dataProvider.set(storageKeys.notes, notes),

  getSettings: () => dataProvider.get<Settings>(storageKeys.settings, defaultSettings),
  saveSettings: (settings: Settings) => dataProvider.set(storageKeys.settings, settings),

  getRoadmap: (fallback: Stage[]) => dataProvider.get<Stage[]>(storageKeys.roadmap, fallback),
  saveRoadmap: (roadmap: Stage[], options?: { sourceId?: string }) => {
    return dataProvider.set(storageKeys.roadmap, roadmap, options);
  },

  getSkills: () => dataProvider.get<SkillTopic[]>(storageKeys.skills, []),
  saveSkills: (skills: SkillTopic[]) => dataProvider.set(storageKeys.skills, skills),

  getInterviewPrep: () => dataProvider.get<InterviewPrepData>(storageKeys.interviewPrep, { weakAreas: "", companyNotes: "" }),
  saveInterviewPrep: (data: InterviewPrepData) => dataProvider.set(storageKeys.interviewPrep, data),

  getLastLessonId: () => dataProvider.get<string | null>(storageKeys.lastLessonId, null),
  saveLastLessonId: (id: string) => dataProvider.set(storageKeys.lastLessonId, id),

  getDailyScheduleState: () => dataProvider.get<DailyScheduleState>(storageKeys.dailySchedule, defaultDailyScheduleState()),
  saveDailyScheduleState: (state: DailyScheduleState, options?: { sourceId?: string }) => {
    return dataProvider.set(storageKeys.dailySchedule, normalizeDailyScheduleState(state), options);
  },
  clearDailyScheduleState: (options?: { sourceId?: string }) => dataProvider.remove(storageKeys.dailySchedule, options),

  getPomodoroEngine: (fallback: PomodoroEngineState) => dataProvider.get<PomodoroEngineState>(storageKeys.pomodoroEngine, fallback),
  savePomodoroEngine: (state: PomodoroEngineState) => dataProvider.set(storageKeys.pomodoroEngine, state),
  clearPomodoroEngine: () => dataProvider.remove(storageKeys.pomodoroEngine),

  getPomodoroWidgetPreferences: (fallback: PomodoroWidgetPreferences) =>
    dataProvider.get<PomodoroWidgetPreferences>(storageKeys.pomodoroWidgetPrefs, fallback),
  savePomodoroWidgetPreferences: (prefs: PomodoroWidgetPreferences) =>
    dataProvider.set(storageKeys.pomodoroWidgetPrefs, prefs),
};
