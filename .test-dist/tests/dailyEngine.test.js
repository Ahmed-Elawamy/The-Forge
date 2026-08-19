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
const dailyEngine_1 = require("@/lib/services/dailyEngine");
const storage_1 = require("@/lib/services/storage");
function cloneRoadmap() {
    return JSON.parse(JSON.stringify(defaultRoadmap_1.defaultRoadmap));
}
function cloneValue(value) {
    return JSON.parse(JSON.stringify(value));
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
function getLessonById(roadmap, lessonId) {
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
function getTrackLessonIds(roadmap, track) {
    return roadmap
        .filter((stage) => stage.track === track)
        .flatMap((stage) => stage.modules.flatMap((module) => module.lessons.map((lesson) => lesson.id)));
}
function taskLessonIds(tasks) {
    return tasks.reduce((acc, task) => {
        acc[task.track] = task.lessonId ?? "";
        return acc;
    }, {
        frontend: "",
        foundation: "",
        "problem-solving": "",
    });
}
function buildRoadmapWithCompletedFrontendLesson(lessonIdToComplete) {
    const roadmap = cloneRoadmap();
    // Also mark all preceding lessons as completed so recalculateRoadmap
    // doesn't re-lock this lesson due to unmet prerequisites.
    const frontendSequence = getTrackLessonIds(roadmap, "frontend");
    const targetIndex = frontendSequence.indexOf(lessonIdToComplete);
    for (let i = 0; i <= targetIndex; i++) {
        const id = frontendSequence[i];
        if (!id)
            continue;
        const lesson = getLessonById(roadmap, id);
        if (!lesson)
            continue;
        lesson.status = "completed";
        lesson.completionPercentage = 100;
        lesson.workflow?.forEach((step) => {
            step.status = "completed";
            step.completionPercentage = 100;
        });
    }
    return roadmap;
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
(0, node_test_1.test)("Day 1 and Day 2 produce different assignments", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const day1 = dailyEngine_1.DailyEngine.getSnapshot();
    const day1Ids = taskLessonIds(day1.todayTasks);
    for (const task of day1.todayTasks) {
        await dailyEngine_1.DailyEngine.completeTask(task);
    }
    await flush();
    await dailyEngine_1.DailyEngine.continueToTomorrow();
    await flush();
    const day2 = dailyEngine_1.DailyEngine.getSnapshot();
    const day2Ids = taskLessonIds(day2.todayTasks);
    strict_1.default.notDeepEqual(day2Ids, day1Ids);
    strict_1.default.notEqual(day2Ids.frontend, day1Ids.frontend);
    strict_1.default.notEqual(day2Ids.foundation, day1Ids.foundation);
    strict_1.default.notEqual(day2Ids["problem-solving"], day1Ids["problem-solving"]);
});
(0, node_test_1.test)("The same planningDate preserves the same assignments", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const firstSnapshot = dailyEngine_1.DailyEngine.getSnapshot();
    await dailyEngine_1.DailyEngine.reset();
    await dailyEngine_1.DailyEngine.hydrate();
    await flush();
    const secondSnapshot = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(secondSnapshot.planningDate, firstSnapshot.planningDate);
    strict_1.default.deepEqual(taskLessonIds(secondSnapshot.todayTasks), taskLessonIds(firstSnapshot.todayTasks));
    strict_1.default.deepEqual(secondSnapshot.todayTasks.map((task) => ({ id: task.id, lessonId: task.lessonId, isDone: task.isDone })), firstSnapshot.todayTasks.map((task) => ({ id: task.id, lessonId: task.lessonId, isDone: task.isDone })));
});
(0, node_test_1.test)("Completing a daily assignment does not mutate roadmap workflow state", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const task = dailyEngine_1.DailyEngine.getSnapshot().todayTasks.find((item) => item.track === "frontend");
    if (!task)
        throw new Error("Missing frontend task");
    const beforeRoadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    const beforeLesson = getLessonById(beforeRoadmap, task.lessonId ?? "");
    if (!beforeLesson)
        throw new Error("Missing lesson before completion");
    await dailyEngine_1.DailyEngine.completeTask(task);
    await flush();
    const afterRoadmap = await storage_1.storage.getRoadmap(defaultRoadmap_1.defaultRoadmap);
    const afterLesson = getLessonById(afterRoadmap, task.lessonId ?? "");
    if (!afterLesson)
        throw new Error("Missing lesson after completion");
    strict_1.default.deepEqual(afterLesson.workflow, beforeLesson.workflow);
    strict_1.default.equal(afterLesson.status, beforeLesson.status);
});
(0, node_test_1.test)("Continue is blocked until all four assignments are complete", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot();
    await dailyEngine_1.DailyEngine.continueToTomorrow();
    await flush();
    const after = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(after.planningDate, before.planningDate);
    strict_1.default.deepEqual(taskLessonIds(after.todayTasks), taskLessonIds(before.todayTasks));
});
(0, node_test_1.test)("Continue advances exactly one day", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot();
    for (const task of before.todayTasks) {
        await dailyEngine_1.DailyEngine.completeTask(task);
    }
    await flush();
    await dailyEngine_1.DailyEngine.continueToTomorrow();
    await flush();
    const after = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(after.planningDate, (0, roadmapEngine_1.addDaysToDate)(before.planningDate, 1));
});
(0, node_test_1.test)("Two concurrent Continue calls cannot skip a day", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot();
    for (const task of before.todayTasks) {
        await dailyEngine_1.DailyEngine.completeTask(task);
    }
    await flush();
    await Promise.all([dailyEngine_1.DailyEngine.continueToTomorrow(), dailyEngine_1.DailyEngine.continueToTomorrow()]);
    await flush();
    const after = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(after.planningDate, (0, roadmapEngine_1.addDaysToDate)(before.planningDate, 1));
});
(0, node_test_1.test)("Refresh preserves the new day's assignments", async () => {
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot();
    for (const task of before.todayTasks) {
        await dailyEngine_1.DailyEngine.completeTask(task);
    }
    await flush();
    await dailyEngine_1.DailyEngine.continueToTomorrow();
    await flush();
    const day2 = dailyEngine_1.DailyEngine.getSnapshot();
    const day2Tasks = taskLessonIds(day2.todayTasks);
    await dailyEngine_1.DailyEngine.reset();
    await dailyEngine_1.DailyEngine.hydrate();
    await flush();
    const refreshed = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.equal(refreshed.planningDate, day2.planningDate);
    strict_1.default.deepEqual(taskLessonIds(refreshed.todayTasks), day2Tasks);
});
(0, node_test_1.test)("Roadmap completion from Learning is respected by future planning", async () => {
    const roadmap = cloneRoadmap();
    const frontendSequence = getTrackLessonIds(roadmap, "frontend");
    const completedLessonId = frontendSequence[1];
    if (!completedLessonId)
        throw new Error("Missing second frontend lesson");
    const completedRoadmap = buildRoadmapWithCompletedFrontendLesson(completedLessonId);
    await storage_1.storage.saveRoadmap(completedRoadmap);
    await dailyEngine_1.DailyEngine.hydrate();
    const before = dailyEngine_1.DailyEngine.getSnapshot();
    for (const task of before.todayTasks) {
        await dailyEngine_1.DailyEngine.completeTask(task);
    }
    await flush();
    await dailyEngine_1.DailyEngine.continueToTomorrow();
    await flush();
    const after = dailyEngine_1.DailyEngine.getSnapshot();
    strict_1.default.notEqual(after.todayTasks.find((task) => task.track === "frontend")?.lessonId, completedLessonId);
});
