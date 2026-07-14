"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unlockNextLesson = unlockNextLesson;
__exportStar(require("./roadmapEngine"), exports);
/**
 * Backwards compatibility wrapper for pages using the old unlockNextLesson method.
 * In the new engine, locking/unlocking is automatically handled by recalculateRoadmap
 * based on stage and module prerequisites.
 */
function unlockNextLesson(roadmap, completedLessonId) {
    // In the new engine, recalculateRoadmap evaluates prerequisites dynamically,
    // so we can just return the roadmap as is.
    return roadmap;
}
