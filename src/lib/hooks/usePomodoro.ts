"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type PomodoroPhase = "focus" | "short-break" | "long-break";

interface UsePomodoroOptions {
  focusMinutes?: number;
  shortBreakMinutes?: number;
  longBreakMinutes?: number;
  cyclesBeforeLongBreak?: number;
  onPhaseComplete?: (phase: PomodoroPhase) => void;
}

/**
 * Drives a single Pomodoro-style study timer: focus block, short break,
 * long break every N cycles. Consumers only need `secondsLeft`,
 * `phase`, `isRunning`, and the three controls below.
 */
export function usePomodoro({
  focusMinutes = 25,
  shortBreakMinutes = 5,
  longBreakMinutes = 15,
  cyclesBeforeLongBreak = 4,
  onPhaseComplete,
}: UsePomodoroOptions = {}) {
  const phaseSeconds: Record<PomodoroPhase, number> = {
    focus: focusMinutes * 60,
    "short-break": shortBreakMinutes * 60,
    "long-break": longBreakMinutes * 60,
  };

  const [phase, setPhase] = useState<PomodoroPhase>("focus");
  const [secondsLeft, setSecondsLeft] = useState(phaseSeconds.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [completedFocusBlocks, setCompletedFocusBlocks] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const advancePhase = useCallback(() => {
    onPhaseComplete?.(phase);
    if (phase === "focus") {
      const nextCount = completedFocusBlocks + 1;
      setCompletedFocusBlocks(nextCount);
      const nextPhase: PomodoroPhase =
        nextCount % cyclesBeforeLongBreak === 0 ? "long-break" : "short-break";
      setPhase(nextPhase);
      setSecondsLeft(phaseSeconds[nextPhase]);
    } else {
      setPhase("focus");
      setSecondsLeft(phaseSeconds.focus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, completedFocusBlocks, cyclesBeforeLongBreak]);

  const start = useCallback(() => {
    if (intervalRef.current) return;
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setIsRunning(false);
          // Defer so state updates don't collide mid-tick.
          setTimeout(() => advancePhase(), 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [advancePhase]);

  const pause = useCallback(() => {
    clearTimer();
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    setSecondsLeft(phaseSeconds[phase]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const totalSeconds = phaseSeconds[phase];
  const progress = 1 - secondsLeft / totalSeconds;

  return {
    phase,
    secondsLeft,
    totalSeconds,
    progress,
    isRunning,
    completedFocusBlocks,
    start,
    pause,
    reset,
  } as const;
}
