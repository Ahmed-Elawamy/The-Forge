/**
 * Shared domain vocabulary used across every feature module.
 * Keeping these in one place means new features (DSA, Algorithms,
 * Architecture, Interview Prep, ...) can all reuse the same status
 * and difficulty language instead of inventing their own.
 */

export type LessonStatus = "locked" | "unlocked" | "not-started" | "in-progress" | "completed" | "needs-review";

export type Difficulty = "easy" | "medium" | "hard";

export interface Resource {
  id: string;
  label: string;
  url: string;
  type: "article" | "video" | "docs" | "repo";
}

export interface Lesson {
  id: string;
  title: string;
  status: LessonStatus;
  difficulty: Difficulty;
  estimatedMinutes: number;
  notes?: string;
  resources: Resource[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  status: LessonStatus;
  lessons: Lesson[];
}

export interface Stage {
  id: string;
  title: string;
  description: string;
  status: LessonStatus;
  modules: Module[];
}

export interface StudySession {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  stageId: string;
  stageTitle: string;
  moduleId: string;
  moduleTitle: string;
  lessonId: string;
  lessonTitle: string;
  notes?: string;
  status: "completed" | "stopped";
}

export interface StudyGoal {
  id: string;
  targetStudyHours: number;
  targetLessons: number;
  targetProblems: number;
}

export interface Project {
  id: string;
  title: string;
  status: "not-started" | "in-progress" | "completed";
  completedAt?: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: Difficulty;
  status: "unsolved" | "solved" | "review";
  solvedAt?: string;
}

export interface MockInterview {
  id: string;
  title: string;
  completedAt?: string;
  score?: number;
}

export interface Achievement {
  id: string;
  title: string;
  unlockedAt?: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
}

export interface Settings {
  dailyReminderEnabled: boolean;
  theme: "dark";
  locale: "ar";
}

export interface RoadmapProgress {
  overallCompletion: number;
  completedLessons: number;
  totalLessons: number;
  remainingLessons: number;
  estimatedRemainingMinutes: number;
}
