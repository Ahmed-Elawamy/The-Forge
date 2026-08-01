/// <reference types="node" />

import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { getTodayTasks } from "@/lib/services/daily";
import { DailyEngine } from "@/lib/services/dailyEngine";
import { storage } from "@/lib/services/storage";
import type { Stage } from "@/types/shared";

type Listener = (event: Event) => void;

function cloneRoadmap(): Stage[] {
  return JSON.parse(JSON.stringify(defaultRoadmap)) as Stage[];
}

function buildSingleLessonRoadmap(
  workflowStatuses: Array<"completed" | "locked" | "not-started">,
  lessonStatus: "not-started" | "in-progress" | "completed",
) {
  const roadmap = cloneRoadmap();
  const stage = roadmap.find((item) => item.id === "frontend.javascript-core");
  if (!stage) throw new Error("Missing frontend.javascript-core stage");

  const module = stage.modules.find((item) => item.id === "frontend.javascript-core.objects");
  if (!module) throw new Error("Missing frontend.javascript-core.objects module");

  const lesson = module.lessons.find((item) => item.id === "frontend.javascript-core.objects.lesson");
  if (!lesson) throw new Error("Missing frontend.javascript-core.objects.lesson lesson");

  lesson.workflow.forEach((step, index) => {
    step.status = workflowStatuses[index] ?? "locked";
    step.completionPercentage = step.status === "completed" ? 100 : 0;
  });
  lesson.status = lessonStatus;
  lesson.completionPercentage = lesson.workflow.length > 0
    ? Math.round((lesson.workflow.filter((step) => step.status === "completed").length / lesson.workflow.length) * 100)
    : 0;

  module.lessons = [lesson];
  module.status = lessonStatus;
  stage.modules = [module];
  stage.status = lessonStatus;

  return [stage] as Stage[];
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

beforeEach(async () => {
  originalWindow = (globalThis as any).window;
  originalDocument = (globalThis as any).document;
  originalCustomEvent = (globalThis as any).CustomEvent;
  installBrowser();
  await DailyEngine.reset();
  await storage.saveRoadmap(cloneRoadmap());
  await flush();
});

afterEach(async () => {
  await DailyEngine.reset();
  (globalThis as any).window = originalWindow;
  (globalThis as any).document = originalDocument;
  (globalThis as any).CustomEvent = originalCustomEvent;
});

test("DailyEngine starts with actionable today tasks", async () => {
  await DailyEngine.hydrate();
  const tasks = DailyEngine.getSnapshot().todayTasks;
  assert.ok(tasks.length > 0);
  assert.ok(tasks.every((task) => task.lessonId && task.actionId));
});

test("Today task selector picks the next incomplete workflow step", async () => {
  const cases = [
    {
      name: "Case 1",
      roadmap: buildSingleLessonRoadmap(["not-started", "locked", "locked", "locked", "locked", "locked"], "not-started"),
      expectedActionId: "study",
    },
    {
      name: "Case 2",
      roadmap: buildSingleLessonRoadmap(["completed", "not-started", "locked", "locked", "locked", "locked"], "in-progress"),
      expectedActionId: "exercises",
    },
    {
      name: "Case 3",
      roadmap: buildSingleLessonRoadmap(["completed", "completed", "completed", "not-started", "locked", "locked"], "in-progress"),
      expectedActionId: "mini-project",
    },
    {
      name: "Case 4",
      roadmap: buildSingleLessonRoadmap(["completed", "completed", "completed", "completed", "completed", "completed"], "completed"),
      expectedActionId: null,
    },
  ] as const;

  for (const testCase of cases) {
    await storage.saveRoadmap(testCase.roadmap);
    const tasks = getTodayTasks(testCase.roadmap);
    const frontendTask = tasks.find((task) => task.track === "frontend");

    if (testCase.expectedActionId === null) {
      assert.equal(frontendTask, undefined, `${testCase.name} should not generate an actionable task`);
    } else {
      assert.ok(frontendTask, `${testCase.name} should generate a frontend task`);
      assert.equal(frontendTask?.actionId, testCase.expectedActionId, `${testCase.name} should pick the next actionable step`);
    }
  }
});

test("Completing a task removes it from Today's active tasks and mutates roadmap", async () => {
  await DailyEngine.hydrate();
  const before = DailyEngine.getSnapshot().todayTasks;
  assert.ok(before.length > 0);

  const task = before[0];
  if (!task) throw new Error("Missing task");

  await DailyEngine.completeTask(task);
  await flush();

  const after = DailyEngine.getSnapshot().todayTasks;
  const updatedTask = after.find((item) => item.id === task.id);
  assert.ok(updatedTask, "The same lesson should stay visible with the next workflow step");
  assert.notEqual(updatedTask?.actionId, task.actionId);

  // The roadmap should be mutated
  const roadmap = await storage.getRoadmap(defaultRoadmap);
  let foundLesson = false;
  let foundStudyStep = false;
  for (const stage of roadmap) {
    for (const mod of stage.modules) {
      for (const les of mod.lessons) {
        if (les.id === task.lessonId) {
          foundLesson = true;
          const studyStep = les.workflow.find(w => w.id === task.actionId);
          if (studyStep && studyStep.status === "completed") {
            foundStudyStep = true;
          }
        }
      }
    }
  }
  assert.ok(foundLesson, "Lesson must exist");
  assert.ok(foundStudyStep, "Study step must be marked as completed in roadmap");
});

test("completeTask advances to the next workflow step", async () => {
  const roadmap = buildSingleLessonRoadmap(["not-started", "locked", "locked", "locked", "locked", "locked"], "not-started");
  await storage.saveRoadmap(roadmap);
  await DailyEngine.sync();
  await flush();

  const initialTask = DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
  assert.ok(initialTask, "Initial frontend task should exist");
  assert.equal(initialTask?.actionId, "study");

  await DailyEngine.completeTask(initialTask);
  await flush();

  const nextTask = DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
  assert.ok(nextTask, "Next frontend task should exist");
  assert.equal(nextTask?.actionId, "exercises");
  assert.equal(nextTask?.isDone, true);

  const storedRoadmap = await storage.getRoadmap(defaultRoadmap);
  const stage = storedRoadmap.find((item) => item.id === "frontend.javascript-core");
  const lesson = stage?.modules[0]?.lessons[0];
  assert.ok(lesson, "Lesson should still exist in roadmap");
  assert.equal(lesson?.workflow.find((step) => step.id === "study")?.status, "completed");
  assert.equal(lesson?.workflow.find((step) => step.id === "exercises")?.status, "not-started");
});

test("Previewing tomorrow does not mutate today's roadmap", async () => {
  const roadmap = buildSingleLessonRoadmap(["not-started", "locked", "locked", "locked", "locked", "locked"], "not-started");
  await storage.saveRoadmap(roadmap);
  await DailyEngine.sync();
  await flush();

  const initialTask = DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
  if (!initialTask) throw new Error("Missing initial frontend task");

  await DailyEngine.completeTask(initialTask);
  await flush();

  const afterCompletion = DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
  assert.ok(afterCompletion);
  assert.equal(afterCompletion?.actionId, "exercises");

  const storedRoadmapBeforePreview = await storage.getRoadmap(defaultRoadmap);
  await DailyEngine.togglePreviewTomorrow();
  await flush();

  const previewState = DailyEngine.getSnapshot();
  assert.equal(previewState.previewTomorrow, true);

  const storedRoadmap = await storage.getRoadmap(defaultRoadmap);
  const stage = storedRoadmap.find((item) => item.id === "frontend.javascript-core");
  const lesson = stage?.modules[0]?.lessons[0];
  assert.ok(lesson, "Lesson should still exist in roadmap");
  assert.deepEqual(
    lesson?.workflow.map((step) => ({ id: step.id, status: step.status })),
    storedRoadmapBeforePreview.find((item) => item.id === "frontend.javascript-core")?.modules[0]?.lessons[0]?.workflow.map((step) => ({ id: step.id, status: step.status }))
  );
});

test("Refreshing clears preview mode without changing today's state", async () => {
  await DailyEngine.hydrate();
  const initial = DailyEngine.getSnapshot().todayTasks;
  assert.ok(initial.length > 0);

  await DailyEngine.togglePreviewTomorrow();
  await flush();

  await DailyEngine.reset();
  await DailyEngine.hydrate();
  await flush();

  const afterRefresh = DailyEngine.getSnapshot();
  assert.equal(afterRefresh.previewTomorrow, false);
  assert.equal(afterRefresh.todayTasks.length, initial.length);
});
