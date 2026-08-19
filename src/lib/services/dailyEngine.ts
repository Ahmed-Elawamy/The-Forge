import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { recalculateRoadmap } from "@/features/roadmap/utils/roadmapEngine";
import { subscribeStorageChanged } from "@/lib/services/appEvents";
import { advanceDailyPlan, buildInitialDailyPlan, normalizeDailyPlan } from "@/lib/services/dailyPlanner";
import { DAILY_ENGINE_SOURCE_ID, storage } from "@/lib/services/storage";
import type { DailyPlan, DailyTask, Lesson, Stage } from "@/types/shared";
import type { StudySession } from "@/types/shared";
import { getTodayDateStr } from "@/features/roadmap/utils/roadmapEngine";

type DailyEngineSnapshot = {
  planningDate: string;
  todayTasks: DailyTask[];
  hydrated: boolean;
  isAdvancing: boolean;
};

type DailyEngineContext = {
  roadmap: Stage[];
  sessions: StudySession[];
  plan: DailyPlan;
};

const RELEVANT_KEYS = new Set(["roadmap", "study-sessions", "today-plan"]);

function getDefaultSnapshot(): DailyEngineSnapshot {
  return {
    planningDate: getTodayDateStr(),
    todayTasks: [],
    hydrated: false,
    isAdvancing: false,
  };
}

function hasLegacyCompletedTaskIds(plan: unknown): plan is { planningDate?: string; completedTaskIds: string[] } {
  return Boolean(plan)
    && typeof plan === "object"
    && Array.isArray((plan as { completedTaskIds?: unknown }).completedTaskIds)
    && !Array.isArray((plan as { assignments?: unknown }).assignments);
}

function hasAssignments(plan: unknown): plan is DailyPlan {
  return Boolean(plan)
    && typeof plan === "object"
    && Array.isArray((plan as { assignments?: unknown }).assignments);
}

function findLessonInfoInRoadmap(roadmap: Stage[], lessonId: string): { lesson: Lesson; stageTitle: string } | null {
  for (const stage of roadmap) {
    for (const module of stage.modules) {
      for (const lesson of module.lessons) {
        if (lesson.id === lessonId) {
          return { lesson, stageTitle: stage.title };
        }
      }
    }
  }

  return null;
}

function buildTodayTasks(plan: DailyPlan, roadmap: Stage[]): DailyTask[] {
  return plan.assignments.map((assignment) => {
    const info = findLessonInfoInRoadmap(roadmap, assignment.lessonId);
    const title = info?.lesson.title ?? assignment.lessonId;
    const stageTitle = info?.stageTitle ?? "Unknown Stage";

    return {
      id: `daily:${assignment.track}:${assignment.lessonId}`,
      title,
      category: "study",
      isDone: assignment.completed,
      track: assignment.track,
      stageTitle,
      lessonId: assignment.lessonId,
    };
  });
}

function getSnapshotKey(snapshot: DailyEngineSnapshot) {
  return JSON.stringify({
    planningDate: snapshot.planningDate,
    taskIds: snapshot.todayTasks.map((task) => task.id),
    completed: snapshot.todayTasks.filter((task) => task.isDone).map((task) => task.id),
    isAdvancing: snapshot.isAdvancing,
  });
}

let state: DailyEngineSnapshot = getDefaultSnapshot();
let hydrationPromise: Promise<void> | null = null;
let completionPromise: Promise<void> | null = null;
let advancePromise: Promise<void> | null = null;
const listeners = new Set<() => void>();
let unsubscribeStorage: (() => void) | null = null;
let unsubscribeVisibility: (() => void) | null = null;
let lastSnapshotKey = getSnapshotKey(state);

function replaceState(nextState: DailyEngineSnapshot) {
  state = nextState;
  lastSnapshotKey = getSnapshotKey(nextState);
  for (const listener of listeners) {
    listener();
  }
}

function patchState(partialState: Partial<DailyEngineSnapshot>) {
  replaceState({
    ...state,
    ...partialState,
  });
}

async function loadContext(): Promise<DailyEngineContext> {
  const [storedRoadmap, sessions, storedPlan] = await Promise.all([
    storage.getRoadmap(defaultRoadmap),
    storage.getStudySessions(),
    storage.getTodayPlan(),
  ]);

  const roadmap = recalculateRoadmap(storedRoadmap, sessions);
  const rawPlan = storedPlan as unknown;

  let plan: DailyPlan;
  if (hasAssignments(rawPlan) && rawPlan.assignments.length > 0) {
    plan = normalizeDailyPlan(rawPlan);
  } else if (hasLegacyCompletedTaskIds(rawPlan)) {
    const initialPlan = buildInitialDailyPlan(roadmap, rawPlan.planningDate ?? getTodayDateStr());
    const completedTaskIds = new Set(rawPlan.completedTaskIds);
    plan = normalizeDailyPlan({
      ...initialPlan,
      assignments: initialPlan.assignments.map((assignment) => ({
        ...assignment,
        completed:
          completedTaskIds.has(`daily:${assignment.track}:${assignment.lessonId}`)
          || completedTaskIds.has(`task:${assignment.track}:${assignment.lessonId}`)
          || completedTaskIds.has(assignment.lessonId),
      })),
    });
    await storage.saveTodayPlan(plan, { sourceId: DAILY_ENGINE_SOURCE_ID });
  } else {
    plan = buildInitialDailyPlan(roadmap, getTodayDateStr());
    await storage.saveTodayPlan(plan, { sourceId: DAILY_ENGINE_SOURCE_ID });
  }

  return {
    roadmap,
    sessions,
    plan,
  };
}

function createSnapshot(context: DailyEngineContext, isAdvancing: boolean = state.isAdvancing): DailyEngineSnapshot {
  return {
    planningDate: context.plan.planningDate,
    todayTasks: buildTodayTasks(context.plan, context.roadmap),
    hydrated: true,
    isAdvancing,
  };
}

async function regenerate() {
  const context = await loadContext();
  const nextState = createSnapshot(context);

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

async function savePlan(nextPlan: DailyPlan) {
  await storage.saveTodayPlan(nextPlan, { sourceId: DAILY_ENGINE_SOURCE_ID });
  await regenerate();
}

async function completeTask(task: DailyTask) {
  const runCompletion = async () => {
    await hydrate();

    if (!task.lessonId) {
      return;
    }

    const context = await loadContext();
    const targetAssignment = context.plan.assignments.find(
      (assignment) => assignment.track === task.track && assignment.lessonId === task.lessonId,
    );

    if (!targetAssignment || targetAssignment.completed) {
      return;
    }

    const nextPlan: DailyPlan = {
      planningDate: context.plan.planningDate,
      assignments: context.plan.assignments.map((assignment) =>
        assignment.track === task.track && assignment.lessonId === task.lessonId
          ? { ...assignment, completed: true }
          : assignment
      ),
      version: context.plan.version ?? 1,
    };

    await savePlan(nextPlan);
  };

  if (completionPromise) {
    return completionPromise;
  }

  const currentRun = runCompletion().finally(() => {
    completionPromise = null;
  });
  completionPromise = currentRun;
  await currentRun;
}

async function advanceToTomorrow() {
  const runAdvance = async () => {
    await hydrate();

    if (state.isAdvancing) {
      return;
    }

    if (!state.todayTasks.every((task) => task.isDone)) {
      return;
    }

    patchState({ isAdvancing: true });
    try {
      const context = await loadContext();
      if (!context.plan.assignments.every((assignment) => assignment.completed)) {
        return;
      }

      const nextPlan = advanceDailyPlan(context.plan, context.roadmap);
      await savePlan(nextPlan);
    } finally {
      patchState({ isAdvancing: false });
    }
  };

  if (advancePromise) {
    return advancePromise;
  }

  advancePromise = runAdvance().finally(() => {
    advancePromise = null;
  });

  return advancePromise;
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

  completeTask,

  async markTaskDone(task: DailyTask) {
    await completeTask(task);
  },

  async continueToTomorrow() {
    await advanceToTomorrow();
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
    completionPromise = null;
    advancePromise = null;
    state = getDefaultSnapshot();
    lastSnapshotKey = getSnapshotKey(state);
  },
};

export type { DailyEngineSnapshot };
