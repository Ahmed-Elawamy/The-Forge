"use strict";
/// <reference types="node" />
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const strict_1 = __importDefault(require("node:assert/strict"));
const node_test_1 = require("node:test");
const dashboardStats_1 = require("@/features/dashboard/services/dashboardStats");
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const pomodoroEngine_1 = require("@/lib/services/pomodoroEngine");
const storage_1 = require("@/lib/services/storage");
const studySessionLifecycle_1 = require("@/lib/services/studySessionLifecycle");
const studySessionMetrics_1 = require("@/lib/services/studySessionMetrics");
const BASE_TIME = new Date(2026, 6, 12, 12, 0, 0).getTime();
const FOCUS_MINUTES = 25;
const FOCUS_MS = FOCUS_MINUTES * 60 * 1000;
let originalDateNow;
let fakeWindow = null;
function installFakeBrowser() {
    const store = new Map();
    const localStorage = {
        getItem: (key) => (store.has(key) ? store.get(key) : null),
        setItem: (key, value) => {
            store.set(key, value);
        },
        removeItem: (key) => {
            store.delete(key);
        },
        clear: () => {
            store.clear();
        },
        key: (index) => Array.from(store.keys())[index] ?? null,
        get length() {
            return store.size;
        },
    };
    fakeWindow = {
        localStorage,
        addEventListener: () => { },
        removeEventListener: () => { },
        dispatchEvent: () => true,
        setInterval: () => 1,
        clearInterval: () => { },
    };
    globalThis.window = fakeWindow;
    if (typeof globalThis.CustomEvent === "undefined") {
        class CustomEventStub extends Event {
            constructor(type, init) {
                super(type, init);
                this.detail = init?.detail;
            }
        }
        globalThis.CustomEvent = CustomEventStub;
    }
}
function restoreBrowser() {
    globalThis.window = undefined;
    fakeWindow = null;
}
function setNow(timestamp) {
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
    return defaultRoadmap_1.defaultRoadmap.flatMap((stage) => stage.modules.flatMap((module) => module.lessons.map((lesson) => ({ stage, module, lesson }))));
}
function getActiveLesson() {
    const current = (0, roadmapEngine_1.findCurrentLesson)(defaultRoadmap_1.defaultRoadmap);
    if (!current) {
        throw new Error("Expected default roadmap to have at least one lesson");
    }
    return current;
}
async function clearStorage() {
    const win = fakeWindow;
    if (!win)
        return;
    win.localStorage.clear();
    await storage_1.storage.saveRoadmap(defaultRoadmap_1.defaultRoadmap);
}
(0, node_test_1.beforeEach)(async () => {
    originalDateNow = Date.now;
    installFakeBrowser();
    pomodoroEngine_1.__pomodoroEngineTestHooks.reset();
    setNow(BASE_TIME);
    await clearStorage();
});
(0, node_test_1.afterEach)(() => {
    pomodoroEngine_1.__pomodoroEngineTestHooks.reset();
    resetNow();
    restoreBrowser();
});
(0, node_test_1.test)("auto finish creates exactly one completed StudySession with fixed duration", async () => {
    const context = getActiveLesson();
    await pomodoroEngine_1.pomodoroEngine.start({
        currentLessonId: context.lesson.id,
        currentLessonTitle: context.lesson.title,
        currentStageId: context.stage.id,
        currentStageTitle: context.stage.title,
        currentModuleId: context.module.id,
        currentModuleTitle: context.module.title,
        currentWorkflowStep: context.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
    });
    setNow(BASE_TIME + FOCUS_MS + 1000);
    await pomodoroEngine_1.pomodoroEngine.sync();
    const sessions = await storage_1.storage.getStudySessions();
    strict_1.default.equal(sessions.length, 1);
    strict_1.default.equal(sessions[0]?.status, "completed");
    strict_1.default.equal(sessions[0]?.durationMinutes, FOCUS_MINUTES);
    const snapshot = pomodoroEngine_1.pomodoroEngine.getSnapshot();
    strict_1.default.equal(snapshot.isRunning, false);
    strict_1.default.equal(snapshot.isPaused, false);
    strict_1.default.equal(snapshot.remainingSeconds, 0);
    strict_1.default.equal(snapshot.completedPomodorosTotal, 1);
    await pomodoroEngine_1.pomodoroEngine.sync();
    const sessionsAfterDuplicateSync = await storage_1.storage.getStudySessions();
    strict_1.default.equal(sessionsAfterDuplicateSync.length, 1);
});
(0, node_test_1.test)("refresh during focus restores the live timer without duplicating sessions", async () => {
    const context = getActiveLesson();
    await pomodoroEngine_1.pomodoroEngine.start({
        currentLessonId: context.lesson.id,
        currentLessonTitle: context.lesson.title,
        currentStageId: context.stage.id,
        currentStageTitle: context.stage.title,
        currentModuleId: context.module.id,
        currentModuleTitle: context.module.title,
        currentWorkflowStep: context.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
    });
    setNow(BASE_TIME + 5 * 60 * 1000);
    pomodoroEngine_1.__pomodoroEngineTestHooks.reset();
    await pomodoroEngine_1.pomodoroEngine.hydrate();
    const sessions = await storage_1.storage.getStudySessions();
    strict_1.default.equal(sessions.length, 0);
    const snapshot = pomodoroEngine_1.pomodoroEngine.getSnapshot();
    strict_1.default.equal(snapshot.isRunning, true);
    strict_1.default.equal(snapshot.remainingSeconds, FOCUS_MS / 1000 - 5 * 60);
});
(0, node_test_1.test)("refresh after completion does not create a second session", async () => {
    const context = getActiveLesson();
    await pomodoroEngine_1.pomodoroEngine.start({
        currentLessonId: context.lesson.id,
        currentLessonTitle: context.lesson.title,
        currentStageId: context.stage.id,
        currentStageTitle: context.stage.title,
        currentModuleId: context.module.id,
        currentModuleTitle: context.module.title,
        currentWorkflowStep: context.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
    });
    setNow(BASE_TIME + FOCUS_MS + 1000);
    await pomodoroEngine_1.pomodoroEngine.sync();
    strict_1.default.equal((await storage_1.storage.getStudySessions()).length, 1);
    pomodoroEngine_1.__pomodoroEngineTestHooks.reset();
    await pomodoroEngine_1.pomodoroEngine.hydrate();
    await pomodoroEngine_1.pomodoroEngine.sync();
    const sessions = await storage_1.storage.getStudySessions();
    strict_1.default.equal(sessions.length, 1);
});
(0, node_test_1.test)("route navigation and repeated hydration do not create duplicate sessions", async () => {
    const lessons = getLessonContexts();
    const first = lessons[0];
    const second = lessons[1];
    if (!first || !second) {
        throw new Error("Expected at least two lessons in the roadmap");
    }
    await pomodoroEngine_1.pomodoroEngine.start({
        currentLessonId: first.lesson.id,
        currentLessonTitle: first.lesson.title,
        currentStageId: first.stage.id,
        currentStageTitle: first.stage.title,
        currentModuleId: first.module.id,
        currentModuleTitle: first.module.title,
        currentWorkflowStep: first.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
    });
    await pomodoroEngine_1.pomodoroEngine.attachLesson({
        currentLessonId: second.lesson.id,
        currentLessonTitle: second.lesson.title,
        currentStageId: second.stage.id,
        currentStageTitle: second.stage.title,
        currentModuleId: second.module.id,
        currentModuleTitle: second.module.title,
        currentWorkflowStep: second.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
    });
    await pomodoroEngine_1.pomodoroEngine.hydrate();
    await pomodoroEngine_1.pomodoroEngine.hydrate();
    const sessions = await storage_1.storage.getStudySessions();
    strict_1.default.equal(sessions.length, 0);
});
(0, node_test_1.test)("duplicate completion attempts are guarded by sessionId and focusCycleId", async () => {
    const context = getActiveLesson();
    const endedAt = new Date(BASE_TIME + FOCUS_MS);
    const session = (0, studySessionLifecycle_1.createCompletedStudySession)({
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
    await storage_1.storage.saveStudySession(session);
    await storage_1.storage.saveStudySession({ ...session, id: "another-id", sessionId: "another-session-id" });
    const sessions = await storage_1.storage.getStudySessions();
    strict_1.default.equal(sessions.length, 1);
    strict_1.default.equal(sessions[0]?.focusCycleId, "cycle-guard-1");
    strict_1.default.equal(sessions[0]?.sessionId, "session-guard-1");
});
(0, node_test_1.test)("analytics never exceed the sum of unique completed session durations", () => {
    const context = getActiveLesson();
    const endedAt = new Date(BASE_TIME + FOCUS_MS);
    const first = (0, studySessionLifecycle_1.createCompletedStudySession)({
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
    const second = (0, studySessionLifecycle_1.createCompletedStudySession)({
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
    const duplicateSessions = [first, first, second];
    const dedupedMinutes = (0, studySessionMetrics_1.sumStudyHours)((0, studySessionMetrics_1.getCompletedStudySessions)(duplicateSessions));
    const snapshot = (0, dashboardStats_1.buildDashboardSnapshot)({
        sessions: duplicateSessions,
        roadmap: defaultRoadmap_1.defaultRoadmap,
        goal: { id: "daily", targetStudyHours: 3, targetLessons: 1, targetProblems: 2 },
        projects: [],
        problems: [],
        interviews: [],
        now: new Date(BASE_TIME + 3 * FOCUS_MS),
    });
    strict_1.default.equal(dedupedMinutes, 0.8);
    strict_1.default.equal(snapshot.hoursStudied, 0.8);
    strict_1.default.equal(snapshot.studyHoursToday, 0.8);
});
