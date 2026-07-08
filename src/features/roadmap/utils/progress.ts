export * from "./roadmapEngine";

import type { Stage } from "@/types/shared";
import { recalculateRoadmap } from "./roadmapEngine";

/**
 * Backwards compatibility wrapper for pages using the old unlockNextLesson method.
 * In the new engine, locking/unlocking is automatically handled by recalculateRoadmap
 * based on stage and module prerequisites.
 */
export function unlockNextLesson(roadmap: Stage[], completedLessonId: string): Stage[] {
  // In the new engine, recalculateRoadmap evaluates prerequisites dynamically,
  // so we can just return the roadmap as is.
  return roadmap;
}
