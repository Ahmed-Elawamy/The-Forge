"use strict";
/// <reference types="node" />
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = require("node:test");
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const daily_1 = require("@/lib/services/daily");
const dailyEngine_1 = require("@/lib/services/dailyEngine");
const storage_1 = require("@/lib/services/storage");
function cloneRoadmap() {
    return JSON.parse(JSON.stringify(defaultRoadmap_1.defaultRoadmap));
}
function cloneValue(value) {
    return JSON.parse(JSON.stringify(value));
}
function buildFrontendLessonRoadmap(statuses) {
    const roadmap = cloneRoadmap();
    const stage = roadmap.find((item) => item.id === "frontend.javascript-core");
    if (!stage)
        throw new Error("Missing frontend.javascript-core stage");
    const module = stage.modules.find((item) => item.id === "frontend.javascript-core.objects");
    if (!module)
        throw new Error("Missing frontend.javascript-core.objects module");
    const templateLesson = module.lessons[0];
    if (!templateLesson)
        throw new Error("Missing frontend.javascript-core.objects.lesson lesson");
    module.lessons = statuses.map((status, index) => {
        const lesson = cloneValue(templateLesson);
        lesson.id = `frontend.javascript-core.objects-${index}.lesson`;
        lesson.title = `Mastering Objects ${index + 1}`;
        lesson.status = status;
        lesson.completionPercentage = status === "completed" ? 100 : 0;
        return lesson;
    });
    return roadmap;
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
    await storage_1.storage.resetTodayPlan();
    await flush();
});
(0, node_test_1.afterEach)(async () => {
    await dailyEngine_1.DailyEngine.reset();
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
    globalThis.CustomEvent = originalCustomEvent;
});
(0, node_test_1.test)("Today task selector picks the next incomplete lesson", async () => {
    const cases = [
        {
            name: "Case 1",
            roadmap: buildFrontendLessonRoadmap(["not-started", "locked"]),
            expectedLessonId: "frontend.javascript-core.objects-0.lesson",
        },
        {
            name: "Case 2",
            roadmap: buildFrontendLessonRoadmap(["completed", "not-started"]),
            expectedLessonId: "frontend.javascript-core.objects-1.lesson",
        },
        {
            name: "Case 3",
            roadmap: buildFrontendLessonRoadmap(["completed", "completed", "not-started"]),
            expectedLessonId: "frontend.javascript-core.objects-2.lesson",
        },
        {
            name: "Case 4",
            roadmap: buildFrontendLessonRoadmap(["completed", "completed"]),
            expectedLessonId: null,
        },
    ];
    for (const testCase of cases) {
        await storage_1.storage.saveRoadmap(testCase.roadmap);
        const tasks = (0, daily_1.getTodayTasks)(testCase.roadmap);
        const frontendTask = tasks.find((task) => task.track === "frontend");
        if (testCase.expectedLessonId === null) {
            strict_1.default.equal(frontendTask, undefined, `${testCase.name} should not generate a frontend task`);
        }
        else {
            strict_1.default.ok(frontendTask, `${testCase.name} should generate a frontend task`);
            strict_1.default.equal(frontendTask?.lessonId, testCase.expectedLessonId, `${testCase.name} should pick the next actionable lesson`);
        }
    }
});
(0, node_test_1.test)("completeTask marks the daily assignment complete without mutating roadmap", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    strict_1.default.ok(before.length > 0);
    const task = before.find((item) => item.track === "frontend");
    if (!task)
        throw new Error("Missing frontend task");
    await dailyEngine_1.DailyEngine.completeTask(task);
    await flush();
    const after = dailyEngine_1.DailyEngine.getSnapshot().todayTasks;
    const completedTask = after.find((item) => item.id === task.id);
    strict_1.default.ok(completedTask, "The same daily assignment should remain visible");
    strict_1.default.equal(completedTask?.isDone, true, "The task should become checked");
    const storedPlan = await storage_1.storage.getTodayPlan();
    strict_1.default.equal(storedPlan.completedTaskIds.includes(task.id), true, "The daily plan should persist completion");
    const roadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    const stage = roadmap.find((item) => item.id === "frontend.javascript-core");
    const lesson = stage?.modules[0]?.lessons[0];
    strict_1.default.ok(lesson, "Lesson should still exist in roadmap");
    strict_1.default.equal(lesson?.status, "not-started", "Today completion must not mutate roadmap progress");
});
(0, node_test_1.test)("completeTask stays idempotent for an already completed assignment", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const task = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.find((item) => item.track === "frontend");
    if (!task)
        throw new Error("Missing frontend task");
    await dailyEngine_1.DailyEngine.completeTask(task);
    await dailyEngine_1.DailyEngine.completeTask(task);
    await flush();
    const snapshot = dailyEngine_1.DailyEngine.getSnapshot();
    const completedTask = snapshot.todayTasks.find((item) => item.id === task.id);
    strict_1.default.equal(completedTask?.isDone, true);
    const storedPlan = await storage_1.storage.getTodayPlan();
    strict_1.default.equal(storedPlan.completedTaskIds.filter((id) => id === task.id).length, 1, "Completion should not duplicate task ids");
});
(0, node_test_1.test)("continueToTomorrow advances planningDate by one day only after all tasks are complete", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const initialSnapshot = dailyEngine_1.DailyEngine.getSnapshot();
    const initialDate = initialSnapshot.planningDate;
    for (const task of initialSnapshot.todayTasks) {
        await dailyEngine_1.DailyEngine.completeTask(task);
    }
    await flush();
    await dailyEngine_1.DailyEngine.continueToTomorrow();
    await flush();
    const nextSnapshot = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(nextSnapshot.planningDate, (0, roadmapEngine_1.addDaysToDate)(initialDate, 1));
    strict_1.default.ok(nextSnapshot.todayTasks.every((task) => task.isDone === false), "Tomorrow should start with fresh assignments");
    const storedPlan = await storage_1.storage.getTodayPlan();
    strict_1.default.equal(storedPlan.planningDate, (0, roadmapEngine_1.addDaysToDate)(initialDate, 1));
    strict_1.default.deepEqual(storedPlan.completedTaskIds, []);
});
(0, node_test_1.test)("refresh preserves completion state and planning date", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const task = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.find((item) => item.track === "frontend");
    if (!task)
        throw new Error("Missing frontend task");
    await dailyEngine_1.DailyEngine.completeTask(task);
    await flush();
    const planBeforeRefresh = await storage_1.storage.getTodayPlan();
    await dailyEngine_1.DailyEngine.reset();
    await dailyEngine_1.DailyEngine.hydrate();
    await flush();
    const snapshot = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(snapshot.planningDate, planBeforeRefresh.planningDate);
    strict_1.default.equal(snapshot.todayTasks.find((item) => item.id === task.id)?.isDone, true);
});
