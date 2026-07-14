import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { findCurrentLesson, getTodayDateStr, recalculateRoadmap } from "@/features/roadmap/utils/roadmapEngine";
import { storage } from "@/lib/services/storage";
import { getCompletedStudySessions } from "@/lib/services/studySessionMetrics";
import { appendStudySession, createCompletedStudySession, createFocusCycleId } from "@/lib/services/studySessionLifecycle";
import type {
  PomodoroEngineState,
  PomodoroPhase,
  StudySession,
  Stage,
  WorkflowStepType,
} from "@/types/shared";

type PomodoroLessonContext = Pick<
  PomodoroEngineState,
  | "currentLessonId"
  | "currentLessonTitle"
  | "currentStageId"
  | "currentStageTitle"
  | "currentModuleId"
  | "currentModuleTitle"
  | "currentWorkflowStep"
>;

const FOCUS_SECONDS = 25 * 60;
const SHORT_BREAK_SECONDS = 5 * 60;
const LONG_BREAK_SECONDS = 15 * 60;
const CYCLES_BEFORE_LONG_BREAK = 4;

const now = () => Date.now();

function getDefaultState(): PomodoroEngineState {
  return {
    currentLessonId: null,
    currentLessonTitle: null,
    currentStageId: null,
    currentStageTitle: null,
    currentModuleId: null,
    currentModuleTitle: null,
    currentWorkflowStep: null,
    activeFocusCycleId: null,
    phase: "focus",
    sessionLengthSeconds: FOCUS_SECONDS,
    remainingSeconds: FOCUS_SECONDS,
    isRunning: false,
    isPaused: false,
    startTimestamp: null,
    lastTickTimestamp: null,
    completedPomodorosToday: 0,
    completedPomodorosTotal: 0,
    cyclesBeforeLongBreak: CYCLES_BEFORE_LONG_BREAK,
    focusCyclesCompleted: 0,
    hydrated: false,
  };
}

function cloneState(state: PomodoroEngineState): PomodoroEngineState {
  return { ...state };
}

function getPhaseSeconds(phase: PomodoroPhase) {
  switch (phase) {
    case "short-break":
      return SHORT_BREAK_SECONDS;
    case "long-break":
      return LONG_BREAK_SECONDS;
    default:
      return FOCUS_SECONDS;
  }
}

function resolveLessonContext(roadmap: Stage[], lessonId: string | null): PomodoroLessonContext {
  if (!lessonId) {
    const fallback = findCurrentLesson(roadmap);
    return {
      currentLessonId: fallback?.lesson.id ?? null,
      currentLessonTitle: fallback?.lesson.title ?? null,
      currentStageId: fallback?.stage.id ?? null,
      currentStageTitle: fallback?.stage.title ?? null,
      currentModuleId: fallback?.module.id ?? null,
      currentModuleTitle: fallback?.module.title ?? null,
      currentWorkflowStep: fallback?.lesson.workflow.find((step) => step.status === "not-started")?.id ?? null,
    };
  }

  for (const stage of roadmap) {
    for (const module of stage.modules) {
      for (const lesson of module.lessons) {
        if (lesson.id === lessonId) {
          const activeWorkflowStep =
            lesson.workflow.find((step) => step.status === "not-started")
            ?? lesson.workflow.find((step) => step.status !== "completed" && step.status !== "locked")
            ?? null;

          return {
            currentLessonId: lesson.id,
            currentLessonTitle: lesson.title,
            currentStageId: stage.id,
            currentStageTitle: stage.title,
            currentModuleId: module.id,
            currentModuleTitle: module.title,
            currentWorkflowStep: activeWorkflowStep?.id ?? null,
          };
        }
      }
    }
  }

  return resolveLessonContext(roadmap, null);
}

function countCompletedPomodoros(sessions: StudySession[], today = getTodayDateStr()) {
  const completedSessions = getCompletedStudySessions(sessions);

  return {
    completedPomodorosToday: completedSessions.filter((session) => session.date === today).length,
    completedPomodorosTotal: completedSessions.length,
  };
}

function syncStateWithClock(state: PomodoroEngineState, timestamp = now()) {
  if (!state.isRunning || state.startTimestamp === null) {
    return { state, isExpired: false };
  }

  const elapsedSeconds = Math.max(0, Math.floor((timestamp - state.startTimestamp) / 1000));
  const remainingSeconds = state.sessionLengthSeconds - elapsedSeconds;

  if (remainingSeconds > 0) {
    return {
      state: {
        ...state,
        remainingSeconds,
        lastTickTimestamp: timestamp,
      },
      isExpired: false,
    };
  }

  return {
    state: {
      ...state,
      remainingSeconds: 0,
      lastTickTimestamp: timestamp,
    },
    isExpired: true,
  };
}

function sanitizeState(state: PomodoroEngineState): PomodoroEngineState {
  const phase = state.phase || "focus";
  const sessionLengthSeconds = state.sessionLengthSeconds > 0 ? state.sessionLengthSeconds : getPhaseSeconds(phase);
  const remainingSeconds = typeof state.remainingSeconds === "number"
    ? Math.max(0, Math.min(state.remainingSeconds, sessionLengthSeconds))
    : sessionLengthSeconds;

  return {
    ...getDefaultState(),
    ...state,
    phase,
    sessionLengthSeconds,
    remainingSeconds,
    cyclesBeforeLongBreak: state.cyclesBeforeLongBreak || CYCLES_BEFORE_LONG_BREAK,
    focusCyclesCompleted: typeof state.focusCyclesCompleted === "number" ? state.focusCyclesCompleted : 0,
    hydrated: Boolean(state.hydrated),
  };
}

function saveState(nextState: PomodoroEngineState) {
  void storage.savePomodoroEngine(nextState);
}

function replaceState(nextState: PomodoroEngineState) {
  state = nextState;
  for (const listener of listeners) {
    listener();
  }
}

async function persistCompletedSession(snapshot: PomodoroEngineState, endedAt = new Date(now())) {
  const focusCycleId = snapshot.activeFocusCycleId ?? createFocusCycleId();
  const session = createCompletedStudySession({
    state: snapshot,
    endedAt,
    focusCycleId,
    sessionId: `session-${focusCycleId}`,
    status: "completed",
  });
  if (!session) {
    const resetState: PomodoroEngineState = {
      ...snapshot,
      phase: "focus",
      sessionLengthSeconds: FOCUS_SECONDS,
      remainingSeconds: FOCUS_SECONDS,
      isRunning: false,
      isPaused: false,
      startTimestamp: null,
      lastTickTimestamp: endedAt.getTime(),
      activeFocusCycleId: null,
      hydrated: true,
      focusCyclesCompleted: 0,
    };
    replaceState(resetState);
    saveState(resetState);
    return;
  }

  const sessions = await storage.getStudySessions();
  const nextSessions = appendStudySession(sessions, session);
  await storage.saveStudySession(session);

  const roadmap = await storage.getRoadmap(defaultRoadmap);
  const nextRoadmap = recalculateRoadmap(roadmap, nextSessions);
  await storage.saveRoadmap(nextRoadmap);

  const counts = countCompletedPomodoros(nextSessions);
  const completedState: PomodoroEngineState = {
    ...snapshot,
    ...counts,
    phase: "focus",
    sessionLengthSeconds: FOCUS_SECONDS,
    remainingSeconds: 0,
    isRunning: false,
    isPaused: false,
    startTimestamp: null,
    lastTickTimestamp: endedAt.getTime(),
    activeFocusCycleId: null,
    hydrated: true,
    focusCyclesCompleted: 0,
  };

  replaceState(completedState);
  saveState(completedState);
}

function resetToIdleState(snapshot: PomodoroEngineState, timestamp = now()) {
  const nextState: PomodoroEngineState = {
    ...snapshot,
    phase: "focus",
    sessionLengthSeconds: FOCUS_SECONDS,
    remainingSeconds: FOCUS_SECONDS,
    isRunning: false,
    isPaused: false,
    startTimestamp: null,
    lastTickTimestamp: timestamp,
    activeFocusCycleId: null,
    hydrated: true,
    focusCyclesCompleted: 0,
  };

  replaceState(nextState);
  saveState(nextState);
}

function emitLessonContext(context: PomodoroLessonContext) {
  const nextState = {
    ...state,
    ...context,
  };
  replaceState(nextState);
  saveState(nextState);
}

async function advanceClock(timestamp = now()) {
  if (clockAdvanceInFlight) return;
  clockAdvanceInFlight = true;

  try {
    if (!state.isRunning || state.startTimestamp === null) return;

    const snapshot = cloneState(state);
    const synced = syncStateWithClock(snapshot, timestamp);

    if (!synced.isExpired) {
      if (
        synced.state.remainingSeconds !== state.remainingSeconds
        || synced.state.lastTickTimestamp !== state.lastTickTimestamp
      ) {
        replaceState(synced.state);
        saveState(synced.state);
      }
      return;
    }

    if (snapshot.phase === "focus") {
      await persistCompletedSession(snapshot, new Date(timestamp));
      return;
    }

    resetToIdleState(snapshot, timestamp);
  } finally {
    clockAdvanceInFlight = false;
  }
}

let state: PomodoroEngineState = getDefaultState();
const listeners = new Set<() => void>();
let hydrationPromise: Promise<void> | null = null;
let timerId: number | null = null;
let clockAdvanceInFlight = false;

function startTicker() {
  if (timerId !== null || typeof window === "undefined") return;
  timerId = window.setInterval(() => {
    if (!state.isRunning) return;
    void advanceClock();
  }, 1000);
}

async function hydrate() {
  if (hydrationPromise) return hydrationPromise;

  hydrationPromise = (async () => {
    const [storedState, sessions, roadmap] = await Promise.all([
      storage.getPomodoroEngine(getDefaultState()),
      storage.getStudySessions(),
      storage.getRoadmap(defaultRoadmap),
    ]);

    const recalculatedRoadmap = recalculateRoadmap(roadmap, sessions);
    const lessonContext = resolveLessonContext(recalculatedRoadmap, storedState.currentLessonId);
    const counts = countCompletedPomodoros(sessions);
    const mergedState = sanitizeState({
      ...getDefaultState(),
      ...storedState,
      ...lessonContext,
      ...counts,
      hydrated: true,
      sessionLengthSeconds: storedState.sessionLengthSeconds || getPhaseSeconds(storedState.phase || "focus"),
      remainingSeconds:
        typeof storedState.remainingSeconds === "number"
          ? storedState.remainingSeconds
          : storedState.sessionLengthSeconds || FOCUS_SECONDS,
      currentWorkflowStep: storedState.currentWorkflowStep ?? lessonContext.currentWorkflowStep,
      cyclesBeforeLongBreak: storedState.cyclesBeforeLongBreak || CYCLES_BEFORE_LONG_BREAK,
      focusCyclesCompleted:
        typeof storedState.focusCyclesCompleted === "number" ? storedState.focusCyclesCompleted : 0,
      phase: storedState.phase || "focus",
    });

    if (mergedState.isRunning && mergedState.startTimestamp === null) {
      mergedState.isRunning = false;
      mergedState.isPaused = false;
    }

    if (mergedState.isRunning) {
      mergedState.activeFocusCycleId = mergedState.activeFocusCycleId ?? createFocusCycleId();
    } else if (!mergedState.isPaused) {
      mergedState.activeFocusCycleId = null;
    }

    if (mergedState.isRunning && mergedState.startTimestamp !== null) {
      const synced = syncStateWithClock(mergedState, now());
      state = synced.state;
      replaceState(synced.state);
      saveState(synced.state);
      if (synced.isExpired) {
        await advanceClock();
      }
    } else {
      state = mergedState;
      replaceState(mergedState);
      saveState(mergedState);
    }

    startTicker();
  })();

  return hydrationPromise;
}

export const pomodoroEngine = {
  async hydrate() {
    await hydrate();
  },

  getSnapshot() {
    return state;
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  async start(context: PomodoroLessonContext) {
    await hydrate();
    const activeFocusCycleId = createFocusCycleId();
    const nextState: PomodoroEngineState = {
      ...state,
      ...context,
      phase: "focus",
      sessionLengthSeconds: FOCUS_SECONDS,
      remainingSeconds: FOCUS_SECONDS,
      isRunning: true,
      isPaused: false,
      startTimestamp: now(),
      lastTickTimestamp: now(),
      activeFocusCycleId,
      hydrated: true,
      focusCyclesCompleted: 0,
    };

    state = nextState;
    replaceState(nextState);
    saveState(nextState);

    if (context.currentLessonId) {
      void storage.saveLastLessonId(context.currentLessonId);
    }

    startTicker();
  },

  async pause() {
    await hydrate();
    if (!state.isRunning || state.startTimestamp === null) return;

    await advanceClock();
    if (!state.isRunning || state.startTimestamp === null) return;

    const nextState = cloneState(state);
    nextState.isRunning = false;
    nextState.isPaused = true;
    nextState.startTimestamp = null;
    state = nextState;
    replaceState(nextState);
    saveState(nextState);
  },

  async resume() {
    await hydrate();
    if (state.isRunning || !state.isPaused) return;

    const elapsedSeconds = Math.max(0, state.sessionLengthSeconds - state.remainingSeconds);
    const nextState: PomodoroEngineState = {
      ...state,
      isRunning: true,
      isPaused: false,
      startTimestamp: now() - elapsedSeconds * 1000,
      lastTickTimestamp: now(),
      hydrated: true,
    };

    state = nextState;
    replaceState(nextState);
    saveState(nextState);
    startTicker();
  },

  async stop() {
    await hydrate();
    await advanceClock();
    resetToIdleState(cloneState(state));
  },

  async attachLesson(context: PomodoroLessonContext) {
    await hydrate();
    emitLessonContext(context);
    if (context.currentLessonId) {
      void storage.saveLastLessonId(context.currentLessonId);
    }
  },

  async sync() {
    await hydrate();
    await advanceClock();
  },

  async onPhaseExpiry() {
    await hydrate();
    await advanceClock();
  },
};

export const __pomodoroEngineTestHooks = {
  reset() {
    state = getDefaultState();
    hydrationPromise = null;
    timerId = null;
    clockAdvanceInFlight = false;
    listeners.clear();
  },
};
