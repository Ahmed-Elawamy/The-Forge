/// <reference types="node" />

import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

import { buildDashboardSnapshot } from "@/features/dashboard/services/dashboardStats";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { findCurrentLesson } from "@/features/roadmap/utils/roadmapEngine";
import { pomodoroEngine, __pomodoroEngineTestHooks } from "@/lib/services/pomodoroEngine";
import { storage } from "@/lib/services/storage";
import { createCompletedStudySession } from "@/lib/services/studySessionLifecycle";
import { getCompletedStudySessions, sumStudyHours } from "@/lib/services/studySessionMetrics";
import type { Stage, StudySession } from "@/types/shared";

type BrowserWindowStub = {
  localStorage: Storage;
  addEventListener: () => void;
  removeEventListener: () => void;
  dispatchEvent: () => boolean;
  setInterval: () => number;
  clearInterval: () => void;
};

const BASE_TIME = new Date(2026, 6, 12, 12, 0, 0).getTime();
const FOCUS_MINUTES = 25;
const FOCUS_MS = FOCUS_MINUTES * 60 * 1000;

let originalDateNow: typeof Date.now;
let fakeWindow: BrowserWindowStub | null = null;

function installFakeBrowser() {
  const store = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  } as Storage;

  fakeWindow = {
    localStorage,
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => true,
    setInterval: () => 1,
    clearInterval: () => {},
  } as BrowserWindowStub;

  (globalThis as any).window = fakeWindow;

  if (typeof globalThis.CustomEvent === "undefined") {
    class CustomEventStub<T = unknown> extends Event {
      detail: T;
      constructor(type: string, init?: CustomEventInit<T>) {
        super(type, init);
        this.detail = init?.detail as T;
      }
    }
    (globalThis as any).CustomEvent = CustomEventStub;
  }
}

function restoreBrowser() {
  (globalThis as any).window = undefined;
  fakeWindow = null;
}

function setNow(timestamp: number) {
  Object.defineProperty(Date, "now", {
    configurable: true,
    value: () => timestamp,
  });
}

function resetNow() {
  Object.defineProperty(Date, "now", {
    configurable: true,
    value: originalDateNow,
  });
}

function getLessonContexts() {
  return defaultRoadmap.flatMap((stage) =>
    stage.modules.flatMap((module) =>
      module.lessons.map((lesson) => ({ stage, module, lesson }))
    )
  );
}

function getActiveLesson() {
  const current = findCurrentLesson(defaultRoadmap);
  if (!current) {
    throw new Error("Expected default roadmap to have at least one lesson");
  }

  return current;
}

async function clearStorage() {
  const win = fakeWindow;
  if (!win) return;
  win.localStorage.clear();
  await storage.saveRoadmap(defaultRoadmap);
}

beforeEach(async () => {
  originalDateNow = Date.now;
  installFakeBrowser();
  __pomodoroEngineTestHooks.reset();
  setNow(BASE_TIME);
  await clearStorage();
});

afterEach(() => {
  __pomodoroEngineTestHooks.reset();
  resetNow();
  restoreBrowser();
});

test("auto finish creates exactly one completed StudySession with fixed duration", async () => {
  const context = getActiveLesson();

  await pomodoroEngine.start({
    currentLessonId: context.lesson.id,
    currentLessonTitle: context.lesson.title,
    currentStageId: context.stage.id,
    currentStageTitle: context.stage.title,
    currentModuleId: context.module.id,
    currentModuleTitle: context.module.title,
    currentWorkflowStep: context.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
  });

  setNow(BASE_TIME + FOCUS_MS + 1000);
  await pomodoroEngine.sync();

  const sessions = await storage.getStudySessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0]?.status, "completed");
  assert.equal(sessions[0]?.durationMinutes, FOCUS_MINUTES);
  const snapshot = pomodoroEngine.getSnapshot();
  assert.equal(snapshot.isRunning, false);
  assert.equal(snapshot.isPaused, false);
  assert.equal(snapshot.remainingSeconds, 0);
  assert.equal(snapshot.completedPomodorosTotal, 1);

  await pomodoroEngine.sync();
  const sessionsAfterDuplicateSync = await storage.getStudySessions();
  assert.equal(sessionsAfterDuplicateSync.length, 1);
});

test("refresh during focus restores the live timer without duplicating sessions", async () => {
  const context = getActiveLesson();

  await pomodoroEngine.start({
    currentLessonId: context.lesson.id,
    currentLessonTitle: context.lesson.title,
    currentStageId: context.stage.id,
    currentStageTitle: context.stage.title,
    currentModuleId: context.module.id,
    currentModuleTitle: context.module.title,
    currentWorkflowStep: context.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
  });

  setNow(BASE_TIME + 5 * 60 * 1000);
  __pomodoroEngineTestHooks.reset();
  await pomodoroEngine.hydrate();

  const sessions = await storage.getStudySessions();
  assert.equal(sessions.length, 0);
  const snapshot = pomodoroEngine.getSnapshot();
  assert.equal(snapshot.isRunning, true);
  assert.equal(snapshot.remainingSeconds, FOCUS_MS / 1000 - 5 * 60);
});

test("refresh after completion does not create a second session", async () => {
  const context = getActiveLesson();

  await pomodoroEngine.start({
    currentLessonId: context.lesson.id,
    currentLessonTitle: context.lesson.title,
    currentStageId: context.stage.id,
    currentStageTitle: context.stage.title,
    currentModuleId: context.module.id,
    currentModuleTitle: context.module.title,
    currentWorkflowStep: context.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
  });

  setNow(BASE_TIME + FOCUS_MS + 1000);
  await pomodoroEngine.sync();
  assert.equal((await storage.getStudySessions()).length, 1);

  __pomodoroEngineTestHooks.reset();
  await pomodoroEngine.hydrate();
  await pomodoroEngine.sync();

  const sessions = await storage.getStudySessions();
  assert.equal(sessions.length, 1);
});

test("route navigation and repeated hydration do not create duplicate sessions", async () => {
  const lessons = getLessonContexts();
  const first = lessons[0];
  const second = lessons[1];

  if (!first || !second) {
    throw new Error("Expected at least two lessons in the roadmap");
  }

  await pomodoroEngine.start({
    currentLessonId: first.lesson.id,
    currentLessonTitle: first.lesson.title,
    currentStageId: first.stage.id,
    currentStageTitle: first.stage.title,
    currentModuleId: first.module.id,
    currentModuleTitle: first.module.title,
    currentWorkflowStep: first.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
  });

  await pomodoroEngine.attachLesson({
    currentLessonId: second.lesson.id,
    currentLessonTitle: second.lesson.title,
    currentStageId: second.stage.id,
    currentStageTitle: second.stage.title,
    currentModuleId: second.module.id,
    currentModuleTitle: second.module.title,
    currentWorkflowStep: second.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
  });

  await pomodoroEngine.hydrate();
  await pomodoroEngine.hydrate();

  const sessions = await storage.getStudySessions();
  assert.equal(sessions.length, 0);
});

test("duplicate completion attempts are guarded by sessionId and focusCycleId", async () => {
  const context = getActiveLesson();
  const endedAt = new Date(BASE_TIME + FOCUS_MS);
  const session = createCompletedStudySession({
    state: {
      currentLessonId: context.lesson.id,
      currentLessonTitle: context.lesson.title,
      currentStageId: context.stage.id,
      currentStageTitle: context.stage.title,
      currentModuleId: context.module.id,
      currentModuleTitle: context.module.title,
      sessionLengthSeconds: FOCUS_MS / 1000,
    },
    endedAt,
    focusCycleId: "cycle-guard-1",
    sessionId: "session-guard-1",
  });

  if (!session) {
    throw new Error("Expected a study session to be created");
  }

  await storage.saveStudySession(session);
  await storage.saveStudySession({ ...session, id: "another-id", sessionId: "another-session-id" });

  const sessions = await storage.getStudySessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0]?.focusCycleId, "cycle-guard-1");
  assert.equal(sessions[0]?.sessionId, "session-guard-1");
});

test("analytics never exceed the sum of unique completed session durations", () => {
  const context = getActiveLesson();
  const endedAt = new Date(BASE_TIME + FOCUS_MS);
  const first = createCompletedStudySession({
    state: {
      currentLessonId: context.lesson.id,
      currentLessonTitle: context.lesson.title,
      currentStageId: context.stage.id,
      currentStageTitle: context.stage.title,
      currentModuleId: context.module.id,
      currentModuleTitle: context.module.title,
      sessionLengthSeconds: FOCUS_MS / 1000,
    },
    endedAt,
    focusCycleId: "cycle-a",
    sessionId: "session-a",
  });

  const second = createCompletedStudySession({
    state: {
      currentLessonId: context.lesson.id,
      currentLessonTitle: context.lesson.title,
      currentStageId: context.stage.id,
      currentStageTitle: context.stage.title,
      currentModuleId: context.module.id,
      currentModuleTitle: context.module.title,
      sessionLengthSeconds: FOCUS_MS / 1000,
    },
    endedAt: new Date(BASE_TIME + 2 * FOCUS_MS),
    focusCycleId: "cycle-b",
    sessionId: "session-b",
  });

  if (!first || !second) {
    throw new Error("Expected study sessions to be created");
  }

  const duplicateSessions: StudySession[] = [first, first, second];
  const dedupedMinutes = sumStudyHours(getCompletedStudySessions(duplicateSessions));
  const snapshot = buildDashboardSnapshot({
    sessions: duplicateSessions,
    roadmap: defaultRoadmap as Stage[],
    goal: { id: "daily", targetStudyHours: 3, targetLessons: 1, targetProblems: 2 },
    projects: [],
    problems: [],
    interviews: [],
    now: new Date(BASE_TIME + 3 * FOCUS_MS),
  });

  assert.equal(dedupedMinutes, 0.8);
  assert.equal(snapshot.hoursStudied, 0.8);
  assert.equal(snapshot.studyHoursToday, 0.8);
});
