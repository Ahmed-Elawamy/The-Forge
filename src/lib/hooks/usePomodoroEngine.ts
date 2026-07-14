"use client";

import { useEffect, useSyncExternalStore } from "react";
import { pomodoroEngine } from "@/lib/services/pomodoroEngine";
import type { PomodoroEngineState } from "@/types/shared";

function subscribe(callback: () => void) {
  return pomodoroEngine.subscribe(callback);
}

function getSnapshot(): PomodoroEngineState {
  return pomodoroEngine.getSnapshot();
}

export function usePomodoroEngine() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    void pomodoroEngine.hydrate();
  }, []);

  return {
    ...state,
    start: pomodoroEngine.start,
    pause: pomodoroEngine.pause,
    resume: pomodoroEngine.resume,
    stop: pomodoroEngine.stop,
    attachLesson: pomodoroEngine.attachLesson,
    sync: pomodoroEngine.sync,
  } as const;
}
