"use strict";
/// <reference types="node" />
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = require("node:test");
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const dailyEngine_1 = require("@/lib/services/dailyEngine");
const storage_1 = require("@/lib/services/storage");
function cloneRoadmap() {
    return JSON.parse(JSON.stringify(defaultRoadmap_1.defaultRoadmap));
}
function createEventTarget() {
    const listeners = new Map();
    return {
        addEventListener(type, listener) {
            if (!listeners.has(type))
                listeners.set(type, new Set());
            listeners.get(type).add(listener);
        },
        removeEventListener(type, listener) {
            listeners.get(type)?.delete(listener);
        },
        dispatchEvent(event) {
            listeners.get(event.type)?.forEach((listener) => listener(event));
            return true;
        },
    };
}
let originalWindow;
let originalDocument;
let originalCustomEvent;
function installBrowser() {
    const windowTarget = createEventTarget();
    const documentTarget = createEventTarget();
    globalThis.window = {
        ...windowTarget,
        localStorage: (() => {
            const store = new Map();
            return {
                getItem: (key) => (store.has(key) ? store.get(key) : null),
                setItem: (key, value) => store.set(key, value),
                removeItem: (key) => {
                    store.delete(key);
                },
                clear: () => store.clear(),
            };
        })(),
    };
    globalThis.document = {
        ...documentTarget,
        visibilityState: "visible",
    };
    class CustomEventStub extends Event {
        constructor(type, init) {
            super(type, init);
            this.detail = init?.detail;
        }
    }
    globalThis.CustomEvent = CustomEventStub;
}
async function flush() {
    await new Promise((resolve) => setImmediate(resolve));
    await new Promise((resolve) => setImmediate(resolve));
}
(0, node_test_1.beforeEach)(async () => {
    originalWindow = globalThis.window;
    originalDocument = globalThis.document;
    originalCustomEvent = globalThis.CustomEvent;
    installBrowser();
    await dailyEngine_1.DailyEngine.reset();
    await storage_1.storage.saveRoadmap(cloneRoadmap());
    await flush();
});
(0, node_test_1.afterEach)(async () => {
    await dailyEngine_1.DailyEngine.reset();
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.CustomEvent = originalCustomEvent;
});
(0, node_test_1.test)("DailyEngine starts with 3 study tasks", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const tasks = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.equal(tasks.length, 3);
    strict_1.default.equal(tasks.map(t => t.track).join(","), "frontend,computer-science,problem-solving");
});
(0, node_test_1.test)("Completing a task removes it from Today's active tasks and mutates roadmap", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.equal(before.length, 3);
    const task = before[0];
    strict_1.default.ok(task);
    await dailyEngine_1.DailyEngine.completeTask(task);
    await flush();
    const after = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    // It should be gone from the active today list
    strict_1.default.equal(after.length, 2);
    strict_1.default.ok(!after.some((item) => item.id === task.id));
    // The roadmap should be mutated
    const roadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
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
    strict_1.default.ok(foundLesson, "Lesson must exist");
    strict_1.default.ok(foundStudyStep, "Study step must be marked as completed in roadmap");
});
(0, node_test_1.test)("New unlocked lessons do not appear today unless generated again", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const initial = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.equal(initial.length, 3);
    const task = initial[0];
    if (!task || !task.lessonId)
        throw new Error("Missing task");
    // 1. Complete the task (removes it from today tasks)
    await dailyEngine_1.DailyEngine.completeTask(task);
    await flush();
    strict_1.default.equal(dailyEngine_1.DailyEngine.getSnapshot().todayTasks.length, 2);
    // 2. Simulate completing the REST of the lesson in Learning page
    const roadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    for (const stage of roadmap) {
        for (const mod of stage.modules) {
            for (const les of mod.lessons) {
                if (les.id === task.lessonId) {
                    les.workflow.forEach(w => w.status = "completed");
                }
            }
        }
    }
    await storage_1.storage.saveRoadmap(roadmap);
    await dailyEngine_1.DailyEngine.sync();
    await flush();
    // The next lesson is unlocked in the roadmap now, but it SHOULD NOT appear in today's list because it's not in the schedule
    const afterUnlock = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.equal(afterUnlock.length, 2); // Still 2
    // 3. User clicks "Continue to Tomorrow"
    await dailyEngine_1.DailyEngine.generateNextBatch();
    await flush();
    // The newly unlocked lesson should now appear in the new schedule
    const nextDay = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    const r = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    const frontendStage = r.find(s => s.track === "frontend");
    strict_1.default.ok(frontendStage?.modules[0]?.lessons[0]);
    strict_1.default.equal(nextDay.length, 3);
    strict_1.default.notDeepEqual(nextDay.map(t => t.id), initial.map(t => t.id));
});
(0, node_test_1.test)("Refreshing after Continue to Tomorrow keeps the generated schedule", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const initial = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.equal(initial.length, 3);
    await dailyEngine_1.DailyEngine.generateNextBatch();
    await flush();
    const generated = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.map((task) => task.id);
    strict_1.default.equal(generated.length, 3);
    await dailyEngine_1.DailyEngine.reset();
    await dailyEngine_1.DailyEngine.hydrate();
    await flush();
    const afterRefresh = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.map((task) => task.id);
    strict_1.default.deepEqual(afterRefresh, generated);
});
