"use strict";
/// <reference types="node" />
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = require("node:test");
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const daily_1 = require("@/lib/services/daily");
const dailyEngine_1 = require("@/lib/services/dailyEngine");
const storage_1 = require("@/lib/services/storage");
function cloneRoadmap() {
    return JSON.parse(JSON.stringify(defaultRoadmap_1.defaultRoadmap));
}
function buildSingleLessonRoadmap(workflowStatuses, lessonStatus) {
    const roadmap = cloneRoadmap();
    const stage = roadmap.find((item) => item.id === "frontend.javascript-core");
    if (!stage)
        throw new Error("Missing frontend.javascript-core stage");
    const module = stage.modules.find((item) => item.id === "frontend.javascript-core.objects");
    if (!module)
        throw new Error("Missing frontend.javascript-core.objects module");
    const lesson = module.lessons.find((item) => item.id === "frontend.javascript-core.objects.lesson");
    if (!lesson)
        throw new Error("Missing frontend.javascript-core.objects.lesson lesson");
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
    return [stage];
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
(0, node_test_1.test)("DailyEngine starts with actionable today tasks", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const tasks = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.ok(tasks.length > 0);
    strict_1.default.ok(tasks.every((task) => task.lessonId && task.actionId));
});
(0, node_test_1.test)("Today task selector picks the next incomplete workflow step", async () => {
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
    ];
    for (const testCase of cases) {
        await storage_1.storage.saveRoadmap(testCase.roadmap);
        const tasks = (0, daily_1.getTodayTasks)(testCase.roadmap);
        const frontendTask = tasks.find((task) => task.track === "frontend");
        if (testCase.expectedActionId === null) {
            strict_1.default.equal(frontendTask, undefined, `${testCase.name} should not generate an actionable task`);
        }
        else {
            strict_1.default.ok(frontendTask, `${testCase.name} should generate a frontend task`);
            strict_1.default.equal(frontendTask?.actionId, testCase.expectedActionId, `${testCase.name} should pick the next actionable step`);
        }
    }
});
(0, node_test_1.test)("Completing a task removes it from Today's active tasks and mutates roadmap", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.ok(before.length > 0);
    const task = before[0];
    if (!task)
        throw new Error("Missing task");
    await dailyEngine_1.DailyEngine.completeTask(task);
    await flush();
    const after = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    const updatedTask = after.find((item) => item.id === task.id);
    strict_1.default.ok(updatedTask, "The same lesson should stay visible with the next workflow step");
    strict_1.default.notEqual(updatedTask?.actionId, task.actionId);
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
(0, node_test_1.test)("completeTask advances to the next workflow step", async () => {
    const roadmap = buildSingleLessonRoadmap(["not-started", "locked", "locked", "locked", "locked", "locked"], "not-started");
    await storage_1.storage.saveRoadmap(roadmap);
    await dailyEngine_1.DailyEngine.sync();
    await flush();
    const initialTask = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
    strict_1.default.ok(initialTask, "Initial frontend task should exist");
    strict_1.default.equal(initialTask?.actionId, "study");
    await dailyEngine_1.DailyEngine.completeTask(initialTask);
    await flush();
    const nextTask = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
    strict_1.default.ok(nextTask, "Next frontend task should exist");
    strict_1.default.equal(nextTask?.actionId, "exercises");
    strict_1.default.equal(nextTask?.isDone, true);
    const storedRoadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    const stage = storedRoadmap.find((item) => item.id === "frontend.javascript-core");
    const lesson = stage?.modules[0]?.lessons[0];
    strict_1.default.ok(lesson, "Lesson should still exist in roadmap");
    strict_1.default.equal(lesson?.workflow.find((step) => step.id === "study")?.status, "completed");
    strict_1.default.equal(lesson?.workflow.find((step) => step.id === "exercises")?.status, "not-started");
});
(0, node_test_1.test)("Previewing tomorrow does not mutate today's roadmap", async () => {
    const roadmap = buildSingleLessonRoadmap(["not-started", "locked", "locked", "locked", "locked", "locked"], "not-started");
    await storage_1.storage.saveRoadmap(roadmap);
    await dailyEngine_1.DailyEngine.sync();
    await flush();
    const initialTask = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
    if (!initialTask)
        throw new Error("Missing initial frontend task");
    await dailyEngine_1.DailyEngine.completeTask(initialTask);
    await flush();
    const afterCompletion = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.find((task) => task.track === "frontend");
    strict_1.default.ok(afterCompletion);
    strict_1.default.equal(afterCompletion?.actionId, "exercises");
    const storedRoadmapBeforePreview = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    await dailyEngine_1.DailyEngine.togglePreviewTomorrow();
    await flush();
    const previewState = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(previewState.previewTomorrow, true);
    const storedRoadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    const stage = storedRoadmap.find((item) => item.id === "frontend.javascript-core");
    const lesson = stage?.modules[0]?.lessons[0];
    strict_1.default.ok(lesson, "Lesson should still exist in roadmap");
    strict_1.default.deepEqual(lesson?.workflow.map((step) => ({ id: step.id, status: step.status })), storedRoadmapBeforePreview.find((item) => item.id === "frontend.javascript-core")?.modules[0]?.lessons[0]?.workflow.map((step) => ({ id: step.id, status: step.status })));
});
(0, node_test_1.test)("Refreshing clears preview mode without changing today's state", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const initial = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.ok(initial.length > 0);
    await dailyEngine_1.DailyEngine.togglePreviewTomorrow();
    await flush();
    await dailyEngine_1.DailyEngine.reset();
    await dailyEngine_1.DailyEngine.hydrate();
    await flush();
    const afterRefresh = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(afterRefresh.previewTomorrow, false);
    strict_1.default.equal(afterRefresh.todayTasks.length, initial.length);
});
