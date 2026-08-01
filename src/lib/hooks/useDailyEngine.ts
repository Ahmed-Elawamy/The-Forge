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
    togglePreviewTomorrow: DailyEngine.togglePreviewTomorrow,
    completeTask: DailyEngine.completeTask,
    markTaskDone: DailyEngine.markTaskDone,
    reset: DailyEngine.reset,
  } as const satisfies DailyEngineSnapshot & {
    sync: () => Promise<void>;
    togglePreviewTomorrow: () => Promise<void>;
    completeTask: (task: DailyTask) => Promise<void>;
    markTaskDone: (task: DailyTask) => Promise<void>;
    reset: () => Promise<void>;
  };
}
