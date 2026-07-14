"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDailyEngine = useDailyEngine;
const react_1 = require("react");
const dailyEngine_1 = require("@/lib/services/dailyEngine");
function subscribe(callback) {
    return dailyEngine_1.DailyEngine.subscribe(callback);
}
function getSnapshot() {
    return dailyEngine_1.DailyEngine.getSnapshot();
}
function useDailyEngine() {
    const snapshot = (0, react_1.useSyncExternalStore)(subscribe, getSnapshot, getSnapshot);
    (0, react_1.useEffect)(() => {
        void dailyEngine_1.DailyEngine.hydrate();
    }, []);
    return {
        ...snapshot,
        generateTodayPlan: dailyEngine_1.DailyEngine.generateTodayPlan,
        sync: dailyEngine_1.DailyEngine.sync,
        generateNextBatch: dailyEngine_1.DailyEngine.generateNextBatch,
        completeTask: dailyEngine_1.DailyEngine.completeTask,
        markTaskDone: dailyEngine_1.DailyEngine.markTaskDone,
        reset: dailyEngine_1.DailyEngine.reset,
    };
}
