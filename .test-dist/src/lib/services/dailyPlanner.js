"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildInitialDailyPlan = buildInitialDailyPlan;
exports.advanceDailyPlan = advanceDailyPlan;
exports.normalizeDailyPlan = normalizeDailyPlan;
exports.getTrackLessonsForPlan = getTrackLessonsForPlan;
const roadmapEngine_1 = require("@/features/roadmap/utils/roadmapEngine");
const roadmapBuilder_1 = require("@/features/roadmap/data/roadmapBuilder");
const DAILY_TRACKS = ["frontend", "foundation", "problem-solving"];
function isRoadmapCompleted(lesson) {
    return lesson.status === "completed" || lesson.status === "needs-review";
}
function getTrackLessons(roadmap, track) {
    const lessons = [];
    for (const stage of roadmap) {
        if ((0, roadmapBuilder_1.getSuperTrack)(stage.id) !== track)
            continue;
        for (const module of stage.modules) {
            for (const lesson of module.lessons) {
                lessons.push({
                    stageId: stage.id,
                    moduleId: module.id,
                    lesson,
                });
            }
        }
    }
    return lessons;
}
function findLessonIndex(sequence, lessonId) {
    return sequence.findIndex((cursor) => cursor.lesson.id === lessonId);
}
function isSkippable(lesson) {
    return lesson.status === "completed" || lesson.status === "needs-review" || lesson.status === "locked";
}
function selectNextLesson(sequence, previousLessonId) {
    const previousIndex = previousLessonId ? findLessonIndex(sequence, previousLessonId) : -1;
    const startIndex = previousIndex >= 0 ? previousIndex + 1 : 0;
    for (let index = startIndex; index < sequence.length; index++) {
        const cursor = sequence[index];
        if (!cursor)
            continue;
        if (isRoadmapCompleted(cursor.lesson))
            continue;
        return cursor;
    }
    return null;
}
function selectInitialLesson(sequence) {
    for (const cursor of sequence) {
        if (!isSkippable(cursor.lesson)) {
            return cursor;
        }
    }
    return null;
}
function normalizedAssignments(assignments) {
    const seen = new Set();
    return assignments.filter((assignment) => {
        if (seen.has(assignment.track))
            return false;
        seen.add(assignment.track);
        return true;
    });
}
function buildAssignmentsFromPlan(roadmap, previousPlan) {
    return DAILY_TRACKS.map((track) => {
        const sequence = getTrackLessons(roadmap, track);
        const previousAssignment = previousPlan?.assignments.find((assignment) => assignment.track === track) ?? null;
        const selected = previousAssignment
            ? selectNextLesson(sequence, previousAssignment.lessonId)
            : selectInitialLesson(sequence);
        if (!selected) {
            return null;
        }
        const result = {
            track,
            lessonId: selected.lesson.id,
            completed: false,
        };
        return result;
    }).filter((assignment) => Boolean(assignment));
}
function buildInitialDailyPlan(roadmap, planningDate) {
    return {
        planningDate,
        assignments: buildAssignmentsFromPlan(roadmap),
        version: 1,
    };
}
function advanceDailyPlan(previousPlan, roadmap) {
    return {
        planningDate: (0, roadmapEngine_1.addDaysToDate)(previousPlan.planningDate, 1),
        assignments: buildAssignmentsFromPlan(roadmap, previousPlan),
        version: previousPlan.version ?? 1,
    };
}
function normalizeDailyPlan(plan) {
    return {
        planningDate: plan.planningDate || (0, roadmapEngine_1.getTodayDateStr)(),
        assignments: normalizedAssignments(plan.assignments).map((assignment) => ({
            track: assignment.track,
            lessonId: assignment.lessonId,
            completed: Boolean(assignment.completed),
        })),
        version: plan.version ?? 1,
    };
}
function getTrackLessonsForPlan(roadmap, track) {
    return getTrackLessons(roadmap, track);
}
