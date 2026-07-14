"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePomodoroEngine = usePomodoroEngine;
const react_1 = require("react");
const pomodoroEngine_1 = require("@/lib/services/pomodoroEngine");
function subscribe(callback) {
    return pomodoroEngine_1.pomodoroEngine.subscribe(callback);
}
function getSnapshot() {
    return pomodoroEngine_1.pomodoroEngine.getSnapshot();
}
function usePomodoroEngine() {
    const state = (0, react_1.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
    (0, react_1.useEffect)(() => {
        void pomodoroEngine_1.pomodoroEngine.hydrate();
    }, []);
    return {
        ...state,
        start: pomodoroEngine_1.pomodoroEngine.start,
        pause: pomodoroEngine_1.pomodoroEngine.pause,
        resume: pomodoroEngine_1.pomodoroEngine.resume,
        stop: pomodoroEngine_1.pomodoroEngine.stop,
        attachLesson: pomodoroEngine_1.pomodoroEngine.attachLesson,
        sync: pomodoroEngine_1.pomodoroEngine.sync,
    };
}
