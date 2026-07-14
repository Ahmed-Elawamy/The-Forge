import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { addDaysToDate, getTodayDateStr, recalculateRoadmap, completeWorkflowStep } from "@/features/roadmap/utils/roadmapEngine";
import { buildTodayMissionCards, generateDailyPlan, DEFAULT_DAILY_HOURS, getPlannedTaskMinutes, getActiveStudyTasks, type TodayMissionCard } from "@/lib/services/daily";
import { subscribeStorageChanged } from "@/lib/services/appEvents";
import { DAILY_ENGINE_SOURCE_ID, storage } from "@/lib/services/storage";
import type { DailyScheduleState, DailyPlan, DailyTask, Stage } from "@/types/shared";
import type { StudyGoal, StudySession } from "@/types/shared";

type DailyEngineSnapshot = {
  plan: DailyPlan;
  missionCards: TodayMissionCard[];
  todayTasks: DailyTask[];
  completedTaskIds: string[];
  budgetMinutes: number;
  spentBudgetMinutes: number;
  remainingBudgetMinutes: number;
  hasOverflowTasks: boolean;
  hydrated: boolean;
  lastGeneratedAt: number | null;
};

type DailyEngineContext = {
  roadmap: Stage[];
  sessions: StudySession[];
  goal: StudyGoal;
  todayStr: string;
};

const DEFAULT_GOAL: StudyGoal = {
  id: "daily",
  targetStudyHours: DEFAULT_DAILY_HOURS,
  targetLessons: 1,
  targetProblems: 2,
};

const RELEVANT_KEYS = new Set(["roadmap", "study-sessions", "goals", "daily-schedule"]);

function getDefaultSnapshot(): DailyEngineSnapshot {
  return {
    plan: {
      date: getTodayDateStr(),
      tasks: [],
      estimatedTotalMinutes: 0,
    },
    missionCards: [],
    todayTasks: [],
    completedTaskIds: [],
    budgetMinutes: DEFAULT_DAILY_HOURS * 60,
    spentBudgetMinutes: 0,
    remainingBudgetMinutes: DEFAULT_DAILY_HOURS * 60,
    hasOverflowTasks: false,
    hydrated: false,
    lastGeneratedAt: null,
  };
}

function clonePlan(plan: DailyPlan): DailyPlan {
  return {
    ...plan,
    tasks: plan.tasks.map((task) => ({ ...task })),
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

function isPastMissionDate(scheduleDate: string, todayStr: string) {
  return scheduleDate < todayStr;
}

function getTaskMinutesFromId(taskId: string): number {
  if (taskId.startsWith("review:") || taskId.startsWith("review-")) {
    return getPlannedTaskMinutes("review");
  }

  if (!taskId.startsWith("task:")) {
    return 0;
  }

  const [, , , stepId] = taskId.split(":");
  switch (stepId) {
    case "study":
      return getPlannedTaskMinutes("study");
    case "exercises":
      return getPlannedTaskMinutes("exercises");
    case "problem-solving":
      return getPlannedTaskMinutes("problem-solving");
    case "mini-project":
      return getPlannedTaskMinutes("mini-project");
    case "review":
      return getPlannedTaskMinutes("review");
    case "mock-interview":
      return getPlannedTaskMinutes("mock-interview");
    default:
      return 0;
  }
}

function createSnapshot(context: DailyEngineContext, schedule: DailyScheduleState): DailyEngineSnapshot {
  const budgetMinutes = Math.max(1, context.goal.targetStudyHours * 60 || DEFAULT_DAILY_HOURS * 60);
  const activeTasks = getActiveStudyTasks(context.roadmap);
  const todayTasks = activeTasks.filter(t => schedule.taskIds.includes(t.id));

  const completedTaskIds = schedule.taskIds.filter(id => !activeTasks.some(t => t.id === id));

  const spentBudgetMinutes = completedTaskIds.reduce(
    (total, taskId) => total + getTaskMinutesFromId(taskId),
    0
  );
  
  const remainingBudgetMinutes = Math.max(0, budgetMinutes - spentBudgetMinutes);
  
  const plan = generateDailyPlan(
    context.roadmap,
    remainingBudgetMinutes / 60,
    "Normal",
    [],
    completedTaskIds
  );
  plan.date = schedule.date;
  const missionCards = buildTodayMissionCards(context.roadmap);
  const hasOverflowTasks = remainingBudgetMinutes > 0 && plan.estimatedTotalMinutes >= remainingBudgetMinutes;
  return {
    plan,
    missionCards,
    todayTasks,
    completedTaskIds,
    budgetMinutes,
    spentBudgetMinutes,
    remainingBudgetMinutes,
    hasOverflowTasks,
    hydrated: true,
    lastGeneratedAt: schedule.generatedAt,
  };
}

function getSnapshotKey(snapshot: DailyEngineSnapshot) {
  return JSON.stringify({
    date: snapshot.plan.date,
    estimatedTotalMinutes: snapshot.plan.estimatedTotalMinutes,
    taskIds: snapshot.plan.tasks.map((task) => task.id),
    taskDone: snapshot.plan.tasks.map((task) => task.isDone),
    todayTaskIds: snapshot.todayTasks.map((task) => task.id),
    completedTaskIds: snapshot.completedTaskIds,
    budgetMinutes: snapshot.budgetMinutes,
    spentBudgetMinutes: snapshot.spentBudgetMinutes,
    remainingBudgetMinutes: snapshot.remainingBudgetMinutes,
    hasOverflowTasks: snapshot.hasOverflowTasks,
    missionCardIds: snapshot.missionCards.map((card) => card.track),
    missionProgress: snapshot.missionCards.map((card) => card.progress),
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

async function loadContext(todayStr = getTodayDateStr()): Promise<{ context: DailyEngineContext; schedule: DailyScheduleState }> {
  const [storedRoadmap, sessions, goal, schedule] = await Promise.all([
    storage.getRoadmap(defaultRoadmap),
    storage.getStudySessions(),
    storage.getGoals(),
    storage.getDailyScheduleState(),
  ]);

  const refreshedRoadmap = buildContext(storedRoadmap, sessions, goal ?? DEFAULT_GOAL, todayStr).roadmap;
  const activeTasks = getActiveStudyTasks(refreshedRoadmap);

  if ((schedule.taskIds.length === 0 || isPastMissionDate(schedule.date, todayStr)) && activeTasks.length > 0) {
    const nextSchedule: DailyScheduleState = {
      date: todayStr,
      generatedAt: Date.now(),
      taskIds: activeTasks.map(t => t.id),
    };
    await storage.saveDailyScheduleState(nextSchedule, { sourceId: DAILY_ENGINE_SOURCE_ID });
    return {
      context: { roadmap: refreshedRoadmap, sessions, goal: goal ?? DEFAULT_GOAL, todayStr },
      schedule: nextSchedule,
    };
  }

  return {
    context: { roadmap: refreshedRoadmap, sessions, goal: goal ?? DEFAULT_GOAL, todayStr },
    schedule,
  };
}

async function regenerate(todayStr = getTodayDateStr()) {
  const { context, schedule } = await loadContext(todayStr);
  const nextState = createSnapshot(context, schedule);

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
      if (sourceId === DAILY_ENGINE_SOURCE_ID) return;
      if (!RELEVANT_KEYS.has(key)) return;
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
    await regenerate(todayStr);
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

  async generateTodayPlan() {
    await hydrate();
    return clonePlan(state.plan);
  },

  async sync() {
    await hydrate();
    await regenerate();
  },

  async generateNextBatch() {
    await hydrate();
    const [roadmap, sessions] = await Promise.all([
      storage.getRoadmap(defaultRoadmap),
      storage.getStudySessions(),
    ]);

    const todayStr = getTodayDateStr();
    const refreshedRoadmap = recalculateRoadmap(roadmap, sessions, todayStr);
    const nextTasks = getActiveStudyTasks(refreshedRoadmap);
    const nextDate = addDaysToDate(todayStr, 1);
    
    const nextSchedule: DailyScheduleState = {
      date: nextDate,
      generatedAt: Date.now(),
      taskIds: nextTasks.map(t => t.id),
    };

    await storage.saveDailyScheduleState(nextSchedule, { sourceId: DAILY_ENGINE_SOURCE_ID });
    await regenerate(todayStr);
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
