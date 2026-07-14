"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePomodoro = usePomodoro;
const react_1 = require("react");
/**
 * Drives a single Pomodoro-style study timer: focus block, short break,
 * long break every N cycles. Consumers only need `secondsLeft`,
 * `phase`, `isRunning`, and the three controls below.
 */
function usePomodoro({ focusMinutes = 25, shortBreakMinutes = 5, longBreakMinutes = 15, cyclesBeforeLongBreak = 4, onPhaseComplete, } = {}) {
    const phaseSeconds = {
        focus: focusMinutes * 60,
        "short-break": shortBreakMinutes * 60,
        "long-break": longBreakMinutes * 60,
    };
    const [phase, setPhase] = (0, react_1.useState)("focus");
    const [secondsLeft, setSecondsLeft] = (0, react_1.useState)(phaseSeconds.focus);
    const [isRunning, setIsRunning] = (0, react_1.useState)(false);
    const [completedFocusBlocks, setCompletedFocusBlocks] = (0, react_1.useState)(0);
    const intervalRef = (0, react_1.useRef)(null);
    const clearTimer = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };
    (0, react_1.useEffect)(() => clearTimer, []);
    const advancePhase = (0, react_1.useCallback)(() => {
        onPhaseComplete?.(phase);
        if (phase === "focus") {
            const nextCount = completedFocusBlocks + 1;
            setCompletedFocusBlocks(nextCount);
            const nextPhase = nextCount % cyclesBeforeLongBreak === 0 ? "long-break" : "short-break";
            setPhase(nextPhase);
            setSecondsLeft(phaseSeconds[nextPhase]);
        }
        else {
            setPhase("focus");
            setSecondsLeft(phaseSeconds.focus);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, completedFocusBlocks, cyclesBeforeLongBreak]);
    const start = (0, react_1.useCallback)(() => {
        if (intervalRef.current)
            return;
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
    const pause = (0, react_1.useCallback)(() => {
        clearTimer();
        setIsRunning(false);
    }, []);
    const reset = (0, react_1.useCallback)(() => {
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
    };
}
