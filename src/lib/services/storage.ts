import { dataProvider } from "@/lib/repositories/dataProvider";
import type {
  Achievement,
  InterviewPrepData,
  MockInterview,
  Note,
  Problem,
  Project,
  Settings,
  SkillTopic,
  Stage,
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
} as const;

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

export const storage = {
  getStudySessions: () => dataProvider.get<StudySession[]>(storageKeys.studySessions, []),
  saveStudySessions: (sessions: StudySession[]) => dataProvider.set(storageKeys.studySessions, sessions),
  saveStudySession: async (session: StudySession) => {
    const sessions = await storage.getStudySessions();
    await storage.saveStudySessions([...sessions, session]);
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
  saveRoadmap: (roadmap: Stage[]) => dataProvider.set(storageKeys.roadmap, roadmap),

  getSkills: () => dataProvider.get<SkillTopic[]>(storageKeys.skills, []),
  saveSkills: (skills: SkillTopic[]) => dataProvider.set(storageKeys.skills, skills),

  getInterviewPrep: () => dataProvider.get<InterviewPrepData>(storageKeys.interviewPrep, { weakAreas: "", companyNotes: "" }),
  saveInterviewPrep: (data: InterviewPrepData) => dataProvider.set(storageKeys.interviewPrep, data),

  getLastLessonId: () => dataProvider.get<string | null>(storageKeys.lastLessonId, null),
  saveLastLessonId: (id: string) => dataProvider.set(storageKeys.lastLessonId, id),
};
