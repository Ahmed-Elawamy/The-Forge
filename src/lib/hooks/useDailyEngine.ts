"use client";

import { useEffect, useSyncExternalStore } from "react";
import { DailyEngine } from "@/lib/services/dailyEngine";
import type { DailyEngineSnapshot } from "@/lib/services/dailyEngine";
import type { DailyTask } from "@/types/shared";

function subscribe(callback: () => void) {
  return DailyEngine.subscribe(callback);
}

function getSnapshot(): DailyEngineSnapshot {
  return DailyEngine.getSnapshot();
}

export function useDailyEngine() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    void DailyEngine.hydrate();
  }, []);

  return {
    ...snapshot,
    sync: DailyEngine.sync,
    completeTask: DailyEngine.completeTask,
    markTaskDone: DailyEngine.markTaskDone,
    continueToTomorrow: DailyEngine.continueToTomorrow,
    reset: DailyEngine.reset,
  } as const satisfies DailyEngineSnapshot & {
    sync: () => Promise<void>;
    completeTask: (task: DailyTask) => Promise<void>;
    markTaskDone: (task: DailyTask) => Promise<void>;
    continueToTomorrow: () => Promise<void>;
    reset: () => Promise<void>;
  };
}
