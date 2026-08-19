/**
 * Shared domain vocabulary used across every feature module.
 * Keeping these in one place means new features (DSA, Algorithms,
 * Architecture, Interview Prep, ...) can all reuse the same status
 * and difficulty language instead of inventing their own.
 */

export type LessonStatus = "locked" | "unlocked" | "not-started" | "in-progress" | "completed" | "needs-review";

export type Difficulty = "easy" | "medium" | "hard";

export type TrackType =
  | "frontend"
  | "algorithms"
  | "data-structures"
  | "computer-science"
  | "problem-solving"
  | "software-engineering"
  | "computer-systems"
  | "databases";
export type ContentStatus = "locked" | "unlocked" | "not-started" | "in-progress" | "needs-review" | "completed";

export interface LessonMetadata {
  why: string;
  problemSolved: string;
  prerequisites: string[];
  learningObjectives: string[];
  expectedOutcomes: string[];
  commonMistakes: string[];
  interviewQuestions: string[];
  reviewQuestions: string[];
  exerciseChecklist: string[];
  miniProjectDescription: string;
  resources: Resource[];
  careerImpact: string;
  realWorldUsage: string;
  masteryChecklist: string[];
}

export interface Resource {
  id: string;
  label: string;
  url: string;
  type: "article" | "video" | "docs" | "repo";
}

export type WorkflowStepType = "study" | "exercises" | "problem-solving" | "mini-project" | "review" | "mock-interview";

export interface WorkflowStep {
  id: WorkflowStepType;
  label: string;
  status: "locked" | "not-started" | "completed";
  completionPercentage: number; // 0 or 100
}

export interface Lesson {
  id: string;
  title: string;
  parentId: string; // Module ID
  order: number;
  status: LessonStatus;
  estimatedHours: number;
  actualHours: number;
  completionPercentage: number;
  prerequisites: string[]; // List of Lesson IDs that must be completed first
  workflow: WorkflowStep[];
  
  // Spaced repetition & mastery
  reviewIteration: number;
  reviewDate?: string;      // YYYY-MM-DD
  completionDate?: string;  // YYYY-MM-DD
  mastery: number;          // 0-100 percentage or level
  expectedOutcomes: string[];
  metadata: LessonMetadata;
  resources?: Resource[];
}

export interface Module {
  id: string;
  title: string;
  description: string;
  parentId: string; // Stage ID
  order: number;
  status: LessonStatus;
  estimatedHours: number;
  actualHours: number;
  completionPercentage: number;
  prerequisites: string[]; // List of Module IDs that must be completed first
  lessons: Lesson[];
}

export interface Stage {
  id: string;
  title: string;
  description: string;
  track: TrackType;
  parentId: null;
  order: number;
  status: LessonStatus;
  estimatedHours: number;
  actualHours: number;
  completionPercentage: number;
  prerequisites: string[]; // List of Stage IDs that must be completed first
  modules: Module[];
}

export interface StudySession {
  id: string;
  sessionId?: string;
  focusCycleId?: string;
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

export type PomodoroPhase = "focus" | "short-break" | "long-break";

export interface PomodoroEngineState {
  currentLessonId: string | null;
  currentLessonTitle: string | null;
  currentStageId: string | null;
  currentStageTitle: string | null;
  currentModuleId: string | null;
  currentModuleTitle: string | null;
  currentWorkflowStep: WorkflowStepType | null;
  activeFocusCycleId: string | null;
  phase: PomodoroPhase;
  sessionLengthSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isPaused: boolean;
  startTimestamp: number | null;
  lastTickTimestamp: number | null;
  completedPomodorosToday: number;
  completedPomodorosTotal: number;
  cyclesBeforeLongBreak: number;
  focusCyclesCompleted: number;
  hydrated: boolean;
}

export type PomodoroWidgetPosition = "bottom-right" | "bottom-left" | "top-right" | "top-left";
export type PomodoroWidgetSize = "sm" | "md" | "lg";

export interface PomodoroWidgetPreferences {
  position: PomodoroWidgetPosition;
  size: PomodoroWidgetSize;
  isHidden: boolean;
  isCompact: boolean;
}

export type SuperTrack = "frontend" | "foundation" | "problem-solving";

export interface DailyTask {
  id: string;
  title: string;
  category: "study" | "practice" | "project" | "review";
  estimatedMinutes?: number; // Optional - for display only, not scheduling
  isDone: boolean;
  track: SuperTrack;
  stageTitle: string;
  lessonId?: string;
  actionId?: WorkflowStepType;
}

export interface DailyAssignment {
  track: SuperTrack;
  lessonId: string;
  completed: boolean;
}

export interface DailyPlan {
  planningDate: string;
  assignments: DailyAssignment[];
  version?: number;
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
  technologies: string[];
  progress: number;
  notes?: string;
}

export interface Problem {
  id: string;
  title: string;
  platform: string;
  topic: string;
  difficulty: Difficulty;
  status: "unsolved" | "solved" | "review";
  solvedAt?: string;
  notes?: string;
}

// ─── Skills Tracking ─────────────────────────────────────────────────────────

export type SkillCategory = string; // e.g. "dsa" | "algorithms" | "architecture" | "react" | ...

export interface SkillTopic {
  id: string;
  title: string;
  category: SkillCategory;
  status: "not-started" | "in-progress" | "completed";
}

// ─── Interview Prep ──────────────────────────────────────────────────────────

export interface MockInterview {
  id: string;
  title: string;
  completedAt?: string;
  score?: number;
}

export interface InterviewPrepData {
  weakAreas: string;
  companyNotes: string;
}

// ─── General ─────────────────────────────────────────────────────────────────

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
  pinned?: boolean;
  favorite?: boolean;
  createdAt: string;
  updatedAt: string;
  // Optional lesson-level linkage
  lessonId?: string;
  lessonTitle?: string;
  moduleId?: string;
  moduleTitle?: string;
  stageId?: string;
  stageTitle?: string;
}

export interface Settings {
  dailyReminderEnabled: boolean;
  theme: "dark";
  locale: "ar";
}

export interface TrackProgress {
  overallCompletion: number;
  completedLessons: number;
  totalLessons: number;
}

export interface RoadmapProgress {
  overallCompletion: number;
  completedLessons: number;
  totalLessons: number;
  remainingLessons: number;
  estimatedRemainingMinutes: number;
  frontendProgress: TrackProgress;
  algorithmsProgress: TrackProgress;
  dataStructuresProgress: TrackProgress;
  problemSolvingProgress: TrackProgress;
  softwareEngineeringProgress: TrackProgress;
  computerSystemsProgress: TrackProgress;
  databasesProgress: TrackProgress;
}
