import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { getTodayDateStr, recalculateRoadmap, completeWorkflowStep } from "@/features/roadmap/utils/roadmapEngine";
import { buildTodayMissionCards, getTodayTasks, type TodayMissionCard } from "@/lib/services/daily";
import { subscribeStorageChanged } from "@/lib/services/appEvents";
import { DAILY_ENGINE_SOURCE_ID, storage } from "@/lib/services/storage";
import type { DailyTask, Stage } from "@/types/shared";
import type { StudyGoal, StudySession } from "@/types/shared";

// Simulate completing all current tasks to project tomorrow's state
function simulateTomorrow(roadmap: Stage[], sessions: StudySession[], todayStr: string): Stage[] {
  let virtualRoadmap = JSON.parse(JSON.stringify(roadmap)) as Stage[];
  const todayTasks = getTodayTasks(virtualRoadmap);
  
  // Complete all current tasks
  for (const task of todayTasks) {
    if (task.lessonId && task.actionId) {
      virtualRoadmap = completeWorkflowStep(virtualRoadmap, task.lessonId, task.actionId, sessions, todayStr);
    }
  }
  
  return recalculateRoadmap(virtualRoadmap, sessions, todayStr);
}

type DailyEngineSnapshot = {
  missionCards: TodayMissionCard[];
  todayTasks: DailyTask[];
  previewTomorrow: boolean;
  hydrated: boolean;
};

type DailyEngineContext = {
  roadmap: Stage[];
  sessions: StudySession[];
  goal: StudyGoal;
  todayStr: string;
};

const DEFAULT_GOAL: StudyGoal = {
  id: "daily",
  targetStudyHours: 3,
  targetLessons: 1,
  targetProblems: 2,
};

const RELEVANT_KEYS = new Set(["roadmap", "study-sessions", "goals"]);

function getDefaultSnapshot(): DailyEngineSnapshot {
  return {
    missionCards: [],
    todayTasks: [],
    previewTomorrow: false,
    hydrated: false,
  };
}

function buildContext(roadmap: Stage[], sessions: StudySession[], goal: StudyGoal, todayStr: string): DailyEngineContext {
  const refreshedRoadmap = recalculateRoadmap(roadmap, sessions, todayStr);
  return {
    roadmap: refreshedRoadmap,
    sessions,
    goal,
    todayStr,
  };
}

function createSnapshot(context: DailyEngineContext, previewTomorrow: boolean = false): DailyEngineSnapshot {
  const roadmapToUse = previewTomorrow 
    ? simulateTomorrow(context.roadmap, context.sessions, context.todayStr)
    : context.roadmap;

  const todayTasks = getTodayTasks(roadmapToUse);
  const missionCards = buildTodayMissionCards(roadmapToUse);

  const snapshot = {
    missionCards,
    todayTasks,
    previewTomorrow,
    hydrated: true,
  };
  return snapshot;
}

function getSnapshotKey(snapshot: DailyEngineSnapshot) {
  return JSON.stringify({
    todayTaskIds: snapshot.todayTasks.map((task) => task.id),
    missionCardIds: snapshot.missionCards.map((card) => card.track),
    missionProgress: snapshot.missionCards.map((card) => card.progress),
    previewTomorrow: snapshot.previewTomorrow,
  });
}

let state: DailyEngineSnapshot = getDefaultSnapshot();
let hydrationPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();
let unsubscribeStorage: (() => void) | null = null;
let unsubscribeVisibility: (() => void) | null = null;
let lastSnapshotKey = getSnapshotKey(state);
let completionQueue: Promise<void> = Promise.resolve();

function replaceState(nextState: DailyEngineSnapshot) {
  state = nextState;
  lastSnapshotKey = getSnapshotKey(nextState);
  for (const listener of listeners) {
    listener();
  }
}

async function loadContext(todayStr = getTodayDateStr()): Promise<DailyEngineContext> {
  const [storedRoadmap, sessions, goal] = await Promise.all([
    storage.getRoadmap(defaultRoadmap),
    storage.getStudySessions(),
    storage.getGoals(),
  ]);

  return buildContext(storedRoadmap, sessions, goal ?? DEFAULT_GOAL, todayStr);
}

async function regenerate(todayStr = getTodayDateStr(), previewTomorrow: boolean = false) {
  const context = await loadContext(todayStr);
  const nextState = createSnapshot(context, previewTomorrow);

  const nextKey = getSnapshotKey(nextState);
  if (getSnapshotKey(nextState) !== lastSnapshotKey) {
    replaceState(nextState);
    return;
  }

  state = nextState;
}

function startSubscriptions() {
  if (typeof window === "undefined") return;
  if (!unsubscribeStorage) {
    unsubscribeStorage = subscribeStorageChanged(({ key, sourceId }) => {
      if (sourceId === DAILY_ENGINE_SOURCE_ID) {
        return;
      }
      if (!RELEVANT_KEYS.has(key)) {
        return;
      }
      void regenerate();
    });
  }

  if (!unsubscribeVisibility) {
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void regenerate();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    unsubscribeVisibility = () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }
}

async function hydrate() {
  if (hydrationPromise) return hydrationPromise;

  hydrationPromise = (async () => {
    await regenerate();
    startSubscriptions();
  })();

  return hydrationPromise;
}

async function completeTask(task: DailyTask) {
  const runCompletion = async () => {
    await hydrate();

    if (!task.lessonId || !task.actionId) {
      return;
    }

    const storedRoadmap = await storage.getRoadmap(defaultRoadmap);
    const sessions = await storage.getStudySessions();
    const todayStr = getTodayDateStr();

    const nextRoadmap = completeWorkflowStep(storedRoadmap, task.lessonId, task.actionId, sessions, todayStr);
    await storage.saveRoadmap(nextRoadmap, { sourceId: DAILY_ENGINE_SOURCE_ID });
    await regenerate(todayStr, state.previewTomorrow);
  };

  const currentRun = completionQueue.then(runCompletion, runCompletion);
  completionQueue = currentRun.then(() => undefined, () => undefined);
  await currentRun;
}

export const DailyEngine = {
  async hydrate() {
    await hydrate();
  },

  getSnapshot(): DailyEngineSnapshot {
    return state;
  },

  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  async sync() {
    await hydrate();
    await regenerate();
  },

  async togglePreviewTomorrow() {
    await hydrate();
    const nextPreview = !state.previewTomorrow;
    await regenerate(getTodayDateStr(), nextPreview);
  },

  completeTask,

  async markTaskDone(task: DailyTask) {
    await completeTask(task);
  },

  async reset() {
    if (unsubscribeStorage) {
      unsubscribeStorage();
      unsubscribeStorage = null;
    }
    if (unsubscribeVisibility) {
      unsubscribeVisibility();
      unsubscribeVisibility = null;
    }
    hydrationPromise = null;
    completionQueue = Promise.resolve();
    state = getDefaultSnapshot();
    lastSnapshotKey = getSnapshotKey(state);
  },
};

export type { DailyEngineSnapshot };
