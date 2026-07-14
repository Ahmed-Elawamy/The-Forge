/// <reference types="node" />

import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { DailyEngine } from "@/lib/services/dailyEngine";
import { storage } from "@/lib/services/storage";
import type { Stage } from "@/types/shared";

type Listener = (event: Event) => void;

function cloneRoadmap(): Stage[] {
  return JSON.parse(JSON.stringify(defaultRoadmap)) as Stage[];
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

test("DailyEngine starts with 3 study tasks", async () => {
  await DailyEngine.hydrate();
  const tasks = DailyEngine.getSnapshot().todayTasks;
  assert.equal(tasks.length, 3);
  assert.equal(tasks.map(t => t.track).join(","), "frontend,computer-science,problem-solving");
});

test("Completing a task removes it from Today's active tasks and mutates roadmap", async () => {
  await DailyEngine.hydrate();
  const before = DailyEngine.getSnapshot().todayTasks;
  assert.equal(before.length, 3);

  const task = before[0];
  assert.ok(task);

  await DailyEngine.completeTask(task);
  await flush();

  const after = DailyEngine.getSnapshot().todayTasks;
  // It should be gone from the active today list
  assert.equal(after.length, 2);
  assert.ok(!after.some((item) => item.id === task.id));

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

test("New unlocked lessons do not appear today unless generated again", async () => {
  await DailyEngine.hydrate();
  const initial = DailyEngine.getSnapshot().todayTasks;
  assert.equal(initial.length, 3);

  const task = initial[0];
  if (!task || !task.lessonId) throw new Error("Missing task");

  // 1. Complete the task (removes it from today tasks)
  await DailyEngine.completeTask(task);
  await flush();
  assert.equal(DailyEngine.getSnapshot().todayTasks.length, 2);

  // 2. Simulate completing the REST of the lesson in Learning page
  const roadmap = await storage.getRoadmap(defaultRoadmap);
  for (const stage of roadmap) {
    for (const mod of stage.modules) {
      for (const les of mod.lessons) {
        if (les.id === task.lessonId) {
          les.workflow.forEach(w => w.status = "completed");
        }
      }
    }
  }
  await storage.saveRoadmap(roadmap);
  await DailyEngine.sync();
  await flush();

  // The next lesson is unlocked in the roadmap now, but it SHOULD NOT appear in today's list because it's not in the schedule
  const afterUnlock = DailyEngine.getSnapshot().todayTasks;
  assert.equal(afterUnlock.length, 2); // Still 2

  // 3. User clicks "Continue to Tomorrow"
  await DailyEngine.generateNextBatch();
  await flush();

  // The newly unlocked lesson should now appear in the new schedule
  const nextDay = DailyEngine.getSnapshot().todayTasks;
  const r = await storage.getRoadmap(defaultRoadmap);
  const frontendStage = r.find(s => s.track === "frontend");
  assert.ok(frontendStage?.modules[0]?.lessons[0]);
  
  assert.equal(nextDay.length, 3);
  assert.notDeepEqual(nextDay.map(t => t.id), initial.map(t => t.id));
});

test("Refreshing after Continue to Tomorrow keeps the generated schedule", async () => {
  await DailyEngine.hydrate();
  const initial = DailyEngine.getSnapshot().todayTasks;
  assert.equal(initial.length, 3);

  await DailyEngine.generateNextBatch();
  await flush();

  const generated = DailyEngine.getSnapshot().todayTasks.map((task) => task.id);
  assert.equal(generated.length, 3);

  await DailyEngine.reset();
  await DailyEngine.hydrate();
  await flush();

  const afterRefresh = DailyEngine.getSnapshot().todayTasks.map((task) => task.id);
  assert.deepEqual(afterRefresh, generated);
});
