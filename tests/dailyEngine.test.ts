/// <reference types="node" />

import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { addDaysToDate } from "@/features/roadmap/utils/roadmapEngine";
import { DailyEngine } from "@/lib/services/dailyEngine";
import { storage } from "@/lib/services/storage";
import type { DailyTask, Lesson, LessonStatus, Stage, SuperTrack } from "@/types/shared";

type Listener = (event: Event) => void;

function cloneRoadmap(): Stage[] {
  return JSON.parse(JSON.stringify(defaultRoadmap)) as Stage[];
}

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createEventTarget() {
  const listeners = new Map<string, Set<Listener>>();

  return {
    addEventListener(type: string, listener: Listener) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(listener);
    },
    removeEventListener(type: string, listener: Listener) {
      listeners.get(type)?.delete(listener);
    },
    dispatchEvent(event: Event) {
      listeners.get(event.type)?.forEach((listener) => listener(event));
      return true;
    },
  };
}

let originalWindow: unknown;
let originalDocument: unknown;
let originalCustomEvent: unknown;

function installBrowser() {
  const windowTarget = createEventTarget();
  const documentTarget = createEventTarget();

  (globalThis as any).window = {
    ...windowTarget,
    localStorage: (() => {
      const store = new Map<string, string>();
      return {
        getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => store.clear(),
      };
    })(),
  };

  (globalThis as any).document = {
    ...documentTarget,
    visibilityState: "visible",
  };

  class CustomEventStub<T = unknown> extends Event {
    detail: T;
    constructor(type: string, init?: CustomEventInit<T>) {
      super(type, init);
      this.detail = init?.detail as T;
    }
  }

  (globalThis as any).CustomEvent = CustomEventStub;
}

async function flush() {
  await new Promise<void>((resolve) => setImmediate(resolve));
  await new Promise<void>((resolve) => setImmediate(resolve));
}

function getLessonById(roadmap: Stage[], lessonId: string): Lesson | null {
  for (const stage of roadmap) {
    for (const module of stage.modules) {
      for (const lesson of module.lessons) {
        if (lesson.id === lessonId) {
          return lesson;
        }
      }
    }
  }

  return null;
}

function getTrackLessonIds(roadmap: Stage[], track: DailyTask["track"]) {
  return roadmap
    .filter((stage) => stage.track === track)
    .flatMap((stage) => stage.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id)));
}

function taskLessonIds(tasks: DailyTask[]) {
  return tasks.reduce<Record<SuperTrack, string>>((acc, task) => {
    acc[task.track] = task.lessonId ?? "";
    return acc;
  }, {
    frontend: "",
    foundation: "",
    "problem-solving": "",
  });
}

function buildRoadmapWithCompletedFrontendLesson(lessonIdToComplete: string) {
  const roadmap = cloneRoadmap();

  // Also mark all preceding lessons as completed so recalculateRoadmap
  // doesn't re-lock this lesson due to unmet prerequisites.
  const frontendSequence = getTrackLessonIds(roadmap, "frontend");
  const targetIndex = frontendSequence.indexOf(lessonIdToComplete);

  for (let i = 0; i <= targetIndex; i++) {
    const id = frontendSequence[i];
    if (!id) continue;
    const lesson = getLessonById(roadmap, id);
    if (!lesson) continue;
    lesson.status = "completed";
    lesson.completionPercentage = 100;
    lesson.workflow?.forEach((step) => {
      step.status = "completed";
      step.completionPercentage = 100;
    });
  }

  return roadmap;
}

beforeEach(async () => {
  originalWindow = (globalThis as any).window;
  originalDocument = (globalThis as any).document;
  originalCustomEvent = (globalThis as any).CustomEvent;
  installBrowser();
  await DailyEngine.reset();
  await storage.saveRoadmap(cloneRoadmap());
  await storage.resetTodayPlan();
  await flush();
});

afterEach(async () => {
  await DailyEngine.reset();
  (globalThis as any).window = originalWindow;
  (globalThis as any).document = originalDocument;
  (globalThis as any).CustomEvent = originalCustomEvent;
});

test("Day 1 and Day 2 produce different assignments", async () => {
  await DailyEngine.hydrate();
  const day1 = DailyEngine.getSnapshot();
  const day1Ids = taskLessonIds(day1.todayTasks);

  for (const task of day1.todayTasks) {
    await DailyEngine.completeTask(task);
  }
  await flush();

  await DailyEngine.continueToTomorrow();
  await flush();

  const day2 = DailyEngine.getSnapshot();
  const day2Ids = taskLessonIds(day2.todayTasks);

  assert.notDeepEqual(day2Ids, day1Ids);
  assert.notEqual(day2Ids.frontend, day1Ids.frontend);
  assert.notEqual(day2Ids.foundation, day1Ids.foundation);
  assert.notEqual(day2Ids["problem-solving"], day1Ids["problem-solving"]);
});

test("The same planningDate preserves the same assignments", async () => {
  await DailyEngine.hydrate();
  const firstSnapshot = DailyEngine.getSnapshot();

  await DailyEngine.reset();
  await DailyEngine.hydrate();
  await flush();

  const secondSnapshot = DailyEngine.getSnapshot();
  assert.equal(secondSnapshot.planningDate, firstSnapshot.planningDate);
  assert.deepEqual(taskLessonIds(secondSnapshot.todayTasks), taskLessonIds(firstSnapshot.todayTasks));
  assert.deepEqual(
    secondSnapshot.todayTasks.map((task) => ({ id: task.id, lessonId: task.lessonId, isDone: task.isDone })),
    firstSnapshot.todayTasks.map((task) => ({ id: task.id, lessonId: task.lessonId, isDone: task.isDone })),
  );
});

test("Completing a daily assignment does not mutate roadmap workflow state", async () => {
  await DailyEngine.hydrate();
  const task = DailyEngine.getSnapshot().todayTasks.find((item) => item.track === "frontend");
  if (!task) throw new Error("Missing frontend task");

  const beforeRoadmap = await storage.getRoadmap(defaultRoadmap);
  const beforeLesson = getLessonById(beforeRoadmap, task.lessonId ?? "");
  if (!beforeLesson) throw new Error("Missing lesson before completion");

  await DailyEngine.completeTask(task);
  await flush();

  const afterRoadmap = await storage.getRoadmap(defaultRoadmap);
  const afterLesson = getLessonById(afterRoadmap, task.lessonId ?? "");
  if (!afterLesson) throw new Error("Missing lesson after completion");

  assert.deepEqual(afterLesson.workflow, beforeLesson.workflow);
  assert.equal(afterLesson.status, beforeLesson.status);
});

test("Continue is blocked until all four assignments are complete", async () => {
  await DailyEngine.hydrate();
  const before = DailyEngine.getSnapshot();

  await DailyEngine.continueToTomorrow();
  await flush();

  const after = DailyEngine.getSnapshot();
  assert.equal(after.planningDate, before.planningDate);
  assert.deepEqual(taskLessonIds(after.todayTasks), taskLessonIds(before.todayTasks));
});

test("Continue advances exactly one day", async () => {
  await DailyEngine.hydrate();
  const before = DailyEngine.getSnapshot();

  for (const task of before.todayTasks) {
    await DailyEngine.completeTask(task);
  }
  await flush();

  await DailyEngine.continueToTomorrow();
  await flush();

  const after = DailyEngine.getSnapshot();
  assert.equal(after.planningDate, addDaysToDate(before.planningDate, 1));
});

test("Two concurrent Continue calls cannot skip a day", async () => {
  await DailyEngine.hydrate();
  const before = DailyEngine.getSnapshot();

  for (const task of before.todayTasks) {
    await DailyEngine.completeTask(task);
  }
  await flush();

  await Promise.all([DailyEngine.continueToTomorrow(), DailyEngine.continueToTomorrow()]);
  await flush();

  const after = DailyEngine.getSnapshot();
  assert.equal(after.planningDate, addDaysToDate(before.planningDate, 1));
});

test("Refresh preserves the new day's assignments", async () => {
  await DailyEngine.hydrate();
  const before = DailyEngine.getSnapshot();

  for (const task of before.todayTasks) {
    await DailyEngine.completeTask(task);
  }
  await flush();

  await DailyEngine.continueToTomorrow();
  await flush();

  const day2 = DailyEngine.getSnapshot();
  const day2Tasks = taskLessonIds(day2.todayTasks);

  await DailyEngine.reset();
  await DailyEngine.hydrate();
  await flush();

  const refreshed = DailyEngine.getSnapshot();
  assert.equal(refreshed.planningDate, day2.planningDate);
  assert.deepEqual(taskLessonIds(refreshed.todayTasks), day2Tasks);
});

test("Roadmap completion from Learning is respected by future planning", async () => {
  const roadmap = cloneRoadmap();
  const frontendSequence = getTrackLessonIds(roadmap, "frontend");
  const completedLessonId = frontendSequence[1];
  if (!completedLessonId) throw new Error("Missing second frontend lesson");

  const completedRoadmap = buildRoadmapWithCompletedFrontendLesson(completedLessonId);
  await storage.saveRoadmap(completedRoadmap);

  await DailyEngine.hydrate();
  const before = DailyEngine.getSnapshot();

  for (const task of before.todayTasks) {
    await DailyEngine.completeTask(task);
  }
  await flush();

  await DailyEngine.continueToTomorrow();
  await flush();

  const after = DailyEngine.getSnapshot();
  assert.notEqual(after.todayTasks.find((task) => task.track === "frontend")?.lessonId, completedLessonId);
});
