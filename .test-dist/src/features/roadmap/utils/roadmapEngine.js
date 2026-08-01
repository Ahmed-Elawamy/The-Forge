"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTodayDateStr = getTodayDateStr;
exports.addDaysToDate = addDaysToDate;
exports.recalculateRoadmap = recalculateRoadmap;
exports.completeWorkflowStep = completeWorkflowStep;
exports.completeLessonReview = completeLessonReview;
exports.postponeLessonReview = postponeLessonReview;
exports.getRoadmapProgress = getRoadmapProgress;
exports.findCurrentLesson = findCurrentLesson;
exports.getMentorInsight = getMentorInsight;
const studySessionMetrics_1 = require("@/lib/services/studySessionMetrics");
// Helper to get today's date string in YYYY-MM-DD local time
function getTodayDateStr() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
// Helper to add days to a date string and return YYYY-MM-DD
function addDaysToDate(dateStr, days) {
    const d = new Date(dateStr + "T12:00:00"); // Use noon to avoid timezone shifts
    d.setDate(d.getDate() + days);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
function cleanLessonTitle(title) {
    return title.replace(/\s*\(Target:\s*\d+\s+problems\)\s*$/, "");
}
/**
 * Derives status from children.
 */
function deriveStatus(childrenStatuses) {
    if (childrenStatuses.length === 0)
        return "not-started";
    if (childrenStatuses.every(s => s === "completed"))
        return "completed";
    if (childrenStatuses.every(s => s === "locked"))
        return "locked";
    if (childrenStatuses.some(s => s === "in-progress" || s === "needs-review" || s === "completed")) {
        return "in-progress";
    }
    return "not-started";
}
/**
 * Pure engine function to recalculate the entire roadmap tree.
 * Computes:
 * - Actual Hours from study sessions.
 * - Workflow step statuses and lesson progress.
 * - Lock/Unlock state propagation based on prerequisites.
 * - Rollups for status, completion %, estimatedHours, actualHours.
 * - Spaced repetition triggers (demoting completed to needs-review if reviewDate is due).
 */
function recalculateRoadmap(roadmap, sessions, todayStr = getTodayDateStr()) {
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
    // 1. First Pass: Create lookup map of completed lessons to resolve prerequisites.
    // We do a temporary check first, then iterate.
    const completedLessonIds = new Set();
    const completedModuleIds = new Set();
    const completedStageIds = new Set();
    // Helper to pre-populate completed sets based on raw input before recalculating
    roadmap.forEach(stage => {
        stage.modules.forEach(mod => {
            mod.lessons.forEach(les => {
                if (les.status === "completed") {
                    completedLessonIds.add(les.id);
                }
            });
            if (mod.status === "completed") {
                completedModuleIds.add(mod.id);
            }
        });
        if (stage.status === "completed") {
            completedStageIds.add(stage.id);
        }
    });
    // Helper to check if prerequisites are met.
    // Guard against undefined arrays that may come from old localStorage data.
    const arePrereqsMet = (prereqs, completedSet) => {
        if (!prereqs || prereqs.length === 0)
            return true;
        return prereqs.every(id => completedSet.has(id));
    };
    // Deep clone roadmap to avoid mutation issues in React state
    const nextRoadmap = JSON.parse(JSON.stringify(roadmap));
    // 2. Main Recalculation loop (Stage -> Module -> Lesson)
    nextRoadmap.forEach((stage, stageIdx) => {
        // Stage prerequisites: Stage K requires Stage K-1
        const stagePrereqsMet = arePrereqsMet(stage.prerequisites, completedStageIds);
        const stageShouldBeLocked = !stagePrereqsMet;
        stage.modules.forEach((mod) => {
            // Module prerequisites: custom + stage lock
            const modPrereqsMet = arePrereqsMet(mod.prerequisites, completedModuleIds);
            const modShouldBeLocked = stageShouldBeLocked || !modPrereqsMet;
            mod.lessons.forEach((les) => {
                // Self-healing: Upgrade legacy data formats if workflow or new props are missing
                if (!les.workflow) {
                    const isUnlocked = les.status !== "locked";
                    les.workflow = [
                        { id: "study", label: "Study", status: isUnlocked ? "not-started" : "locked", completionPercentage: 0 },
                        { id: "exercises", label: "Exercises", status: "locked", completionPercentage: 0 },
                        { id: "problem-solving", label: "Problem Solving", status: "locked", completionPercentage: 0 },
                        { id: "mini-project", label: "Mini Project", status: "locked", completionPercentage: 0 },
                        { id: "review", label: "Review", status: "locked", completionPercentage: 0 },
                        { id: "mock-interview", label: "Mock Interview", status: "locked", completionPercentage: 0 }
                    ];
                    if (les.status === "completed") {
                        les.workflow.forEach(w => { w.status = "completed"; w.completionPercentage = 100; });
                        les.completionPercentage = 100;
                    }
                    else {
                        les.completionPercentage = 0;
                    }
                    les.estimatedHours = 6.0;
                    les.reviewIteration = 0;
                    les.parentId = mod.id;
                    les.order = 1;
                    les.prerequisites = les.prerequisites || [];
                }
                if (les.estimatedHours === undefined)
                    les.estimatedHours = 6.0;
                if (les.prerequisites === undefined)
                    les.prerequisites = [];
                if (les.parentId === undefined)
                    les.parentId = mod.id;
                if (les.order === undefined)
                    les.order = 1;
                // Calculate actual hours for the lesson from logged sessions
                const lessonSessions = completedSessions.filter(s => s.lessonId === les.id);
                les.actualHours = Number((lessonSessions.reduce((sum, s) => sum + s.durationMinutes, 0) / 60).toFixed(1));
                // Lesson prerequisites
                const lesPrereqsMet = arePrereqsMet(les.prerequisites, completedLessonIds);
                const lesShouldBeLocked = modShouldBeLocked || !lesPrereqsMet;
                if (lesShouldBeLocked) {
                    les.status = "locked";
                    les.workflow.forEach(w => {
                        w.status = "locked";
                        w.completionPercentage = 0;
                    });
                    les.completionPercentage = 0;
                }
                else {
                    // Enforce workflow linear unlocking
                    // If the lesson is unlocked, we evaluate its workflow steps in order:
                    // Step 1: Study, Step 2: Exercises, Step 3: Problem Solving, Step 4: Mini Project, Step 5: Review, Step 6: Mock Interview
                    let foundUncompleted = false;
                    les.workflow.forEach((step, stepIdx) => {
                        if (step.status === "completed") {
                            step.completionPercentage = 100;
                        }
                        else {
                            step.completionPercentage = 0;
                            if (!foundUncompleted) {
                                // This is the active workflow step
                                step.status = "not-started";
                                foundUncompleted = true;
                            }
                            else {
                                // Steps after the active one are locked
                                step.status = "locked";
                            }
                        }
                    });
                    // Calculate Lesson Completion %
                    const completedStepsCount = les.workflow.filter(w => w.status === "completed").length;
                    les.completionPercentage = Math.round((completedStepsCount / les.workflow.length) * 100);
                    // Update Lesson Status based on workflow
                    const allStepsCompleted = les.workflow.every(w => w.status === "completed");
                    if (allStepsCompleted) {
                        // Check if it was completed for the first time
                        if (les.status !== "completed" && les.status !== "needs-review") {
                            les.status = "completed";
                            les.completionDate = todayStr;
                            les.reviewIteration = 1;
                            les.reviewDate = addDaysToDate(todayStr, 1); // 1st review scheduled for tomorrow
                            completedLessonIds.add(les.id);
                        }
                        else {
                            // Check if spaced repetition review is due
                            if (les.reviewDate && les.reviewDate <= todayStr) {
                                les.status = "needs-review";
                            }
                            else if (les.status !== "needs-review") {
                                les.status = "completed";
                            }
                            completedLessonIds.add(les.id);
                        }
                    }
                    else {
                        // Not all steps completed
                        if (completedStepsCount > 0) {
                            les.status = "in-progress";
                        }
                        else {
                            les.status = "not-started";
                        }
                        completedLessonIds.delete(les.id);
                    }
                }
            });
            // Roll up Lesson -> Module
            mod.estimatedHours = mod.lessons.reduce((sum, l) => sum + l.estimatedHours, 0);
            mod.actualHours = Number(mod.lessons.reduce((sum, l) => sum + l.actualHours, 0).toFixed(1));
            const modEstHoursSum = mod.lessons.reduce((sum, l) => sum + l.estimatedHours, 0);
            if (modEstHoursSum > 0) {
                mod.completionPercentage = Math.round(mod.lessons.reduce((sum, l) => sum + l.completionPercentage * l.estimatedHours, 0) / modEstHoursSum);
            }
            else {
                mod.completionPercentage = Math.round(mod.lessons.reduce((sum, l) => sum + l.completionPercentage, 0) / Math.max(1, mod.lessons.length));
            }
            mod.status = deriveStatus(mod.lessons.map(l => l.status));
            if (mod.status === "completed") {
                completedModuleIds.add(mod.id);
            }
            else {
                completedModuleIds.delete(mod.id);
            }
        });
        // Roll up Module -> Stage
        stage.estimatedHours = stage.modules.reduce((sum, m) => sum + m.estimatedHours, 0);
        stage.actualHours = Number(stage.modules.reduce((sum, m) => sum + m.actualHours, 0).toFixed(1));
        const stageEstHoursSum = stage.modules.reduce((sum, m) => sum + m.estimatedHours, 0);
        if (stageEstHoursSum > 0) {
            stage.completionPercentage = Math.round(stage.modules.reduce((sum, m) => sum + m.completionPercentage * m.estimatedHours, 0) / stageEstHoursSum);
        }
        else {
            stage.completionPercentage = Math.round(stage.modules.reduce((sum, m) => sum + m.completionPercentage, 0) / Math.max(1, stage.modules.length));
        }
        stage.status = deriveStatus(stage.modules.map(m => m.status));
        if (stage.status === "completed") {
            completedStageIds.add(stage.id);
        }
        else {
            completedStageIds.delete(stage.id);
        }
    });
    return nextRoadmap;
}
/**
 * Completes a specific workflow step in a lesson, automatically saving the state.
 */
function completeWorkflowStep(roadmap, lessonId, stepId, sessions, todayStr = getTodayDateStr()) {
    const nextRoadmap = JSON.parse(JSON.stringify(roadmap));
    let lessonFound = false;
    let stepFound = false;
    for (const stage of nextRoadmap) {
        for (const mod of stage.modules) {
            for (const les of mod.lessons) {
                if (les.id === lessonId) {
                    lessonFound = true;
                    const step = les.workflow.find(w => w.id === stepId);
                    if (step) {
                        stepFound = true;
                        if (step.status !== "locked") {
                            step.status = "completed";
                            step.completionPercentage = 100;
                        }
                    }
                }
            }
        }
    }
    const result = recalculateRoadmap(nextRoadmap, sessions, todayStr);
    return result;
}
/**
 * Completes a pending review session.
 * Increments reviewIteration and schedules the next review date (1, 3, 7, 14, 30, 90 days).
 */
function completeLessonReview(roadmap, lessonId, sessions, todayStr = getTodayDateStr()) {
    const nextRoadmap = JSON.parse(JSON.stringify(roadmap));
    for (const stage of nextRoadmap) {
        for (const mod of stage.modules) {
            for (const les of mod.lessons) {
                if (les.id === lessonId) {
                    const currentIteration = les.reviewIteration || 1;
                    const nextIteration = currentIteration + 1;
                    let nextDays = 1;
                    if (nextIteration === 2)
                        nextDays = 3;
                    else if (nextIteration === 3)
                        nextDays = 7;
                    else if (nextIteration === 4)
                        nextDays = 14;
                    else if (nextIteration === 5)
                        nextDays = 30;
                    else if (nextIteration >= 6)
                        nextDays = 90;
                    les.reviewIteration = nextIteration;
                    les.reviewDate = addDaysToDate(todayStr, nextDays);
                    les.status = "completed"; // Mark completed so it stops warning until due date
                }
            }
        }
    }
    return recalculateRoadmap(nextRoadmap, sessions, todayStr);
}
/**
 * Postpones a pending review session by +1 day.
 */
function postponeLessonReview(roadmap, lessonId, sessions, todayStr = getTodayDateStr()) {
    const nextRoadmap = JSON.parse(JSON.stringify(roadmap));
    for (const stage of nextRoadmap) {
        for (const mod of stage.modules) {
            for (const les of mod.lessons) {
                if (les.id === lessonId) {
                    les.reviewDate = addDaysToDate(todayStr, 1);
                    les.status = "completed"; // Temporarily mark completed
                }
            }
        }
    }
    return recalculateRoadmap(nextRoadmap, sessions, todayStr);
}
/**
 * Helper to get the overall progress metrics for the app.
 */
function getRoadmapProgress(roadmap) {
    const getTrackProgress = (track) => {
        const trackStages = roadmap.filter((s) => s.track === track);
        const trackLessons = trackStages.flatMap((s) => s.modules.flatMap((m) => m.lessons));
        const totalLessons = trackLessons.length;
        const completedLessons = trackLessons.filter((l) => l.status === "completed").length;
        const trackTotalHours = trackStages.reduce((sum, s) => sum + s.estimatedHours, 0);
        let overallCompletion = 0;
        if (trackTotalHours > 0) {
            overallCompletion = Math.round(trackStages.reduce((sum, s) => sum + s.completionPercentage * s.estimatedHours, 0) / trackTotalHours);
        }
        else {
            overallCompletion = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
        }
        return { overallCompletion, completedLessons, totalLessons };
    };
    const lessons = roadmap.flatMap(s => s.modules.flatMap(m => m.lessons));
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter(l => l.status === "completed").length;
    const remainingLessons = Math.max(0, totalLessons - completedLessons);
    // Total estimated hours of uncompleted lessons
    const estimatedRemainingHours = lessons
        .filter(l => l.status !== "completed")
        .reduce((sum, l) => sum + l.estimatedHours * (1 - l.completionPercentage / 100), 0);
    // Overall completion based on weighted stage completion
    const totalEstHours = roadmap.reduce((sum, s) => sum + s.estimatedHours, 0);
    let overallCompletion = 0;
    if (totalEstHours > 0) {
        overallCompletion = Math.round(roadmap.reduce((sum, s) => sum + s.completionPercentage * s.estimatedHours, 0) / totalEstHours);
    }
    else {
        overallCompletion = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    }
    return {
        overallCompletion,
        completedLessons,
        totalLessons,
        remainingLessons,
        estimatedRemainingMinutes: Math.round(estimatedRemainingHours * 60),
        frontendProgress: getTrackProgress("frontend"),
        algorithmsProgress: getTrackProgress("algorithms"),
        dataStructuresProgress: getTrackProgress("data-structures"),
        problemSolvingProgress: getTrackProgress("problem-solving"),
        softwareEngineeringProgress: getTrackProgress("software-engineering"),
        computerSystemsProgress: getTrackProgress("computer-systems"),
        databasesProgress: getTrackProgress("databases"),
    };
}
/**
 * Locates the current active lesson the user should study.
 * Prefers in-progress lessons, then the first unlocked not-started lesson.
 */
function findCurrentLesson(roadmap) {
    for (const stage of roadmap) {
        for (const mod of stage.modules) {
            for (const les of mod.lessons) {
                if (les.status === "in-progress" || les.status === "needs-review") {
                    return { stage, module: mod, lesson: les };
                }
            }
        }
    }
    for (const stage of roadmap) {
        for (const mod of stage.modules) {
            for (const les of mod.lessons) {
                if (les.status === "not-started" || les.status === "unlocked") {
                    return { stage, module: mod, lesson: les };
                }
            }
        }
    }
    // Fallback to first lesson
    const firstStage = roadmap[0];
    const firstModule = firstStage?.modules[0];
    const firstLesson = firstModule?.lessons[0];
    if (!firstStage || !firstModule || !firstLesson)
        return null;
    return { stage: firstStage, module: firstModule, lesson: firstLesson };
}
/**
 * Calculates mentor panel insight data.
 */
function getMentorInsight(roadmap, sessions = []) {
    const completedSessions = (0, studySessionMetrics_1.getCompletedStudySessions)(sessions);
    const current = findCurrentLesson(roadmap);
    let nextLesson = null;
    if (current) {
        let foundCurrent = false;
        for (const stage of roadmap) {
            if (stage.track !== current.stage.track)
                continue;
            for (const mod of stage.modules) {
                for (const les of mod.lessons) {
                    if (foundCurrent && les.status !== "locked") {
                        nextLesson = les;
                        break;
                    }
                    if (les.id === current.lesson.id)
                        foundCurrent = true;
                }
                if (nextLesson)
                    break;
            }
            if (nextLesson)
                break;
        }
    }
    const needingReview = roadmap.flatMap(s => s.modules.flatMap(m => m.lessons)).filter(l => l.status === "needs-review");
    let suggestedProblem = null;
    for (const stage of roadmap) {
        if (stage.track === "problem-solving") {
            for (const mod of stage.modules) {
                for (const les of mod.lessons) {
                    if (les.status === "not-started" || les.status === "in-progress" || les.status === "unlocked") {
                        suggestedProblem = les;
                        break;
                    }
                }
                if (suggestedProblem)
                    break;
            }
        }
        if (suggestedProblem)
            break;
    }
    const currentLessonTasks = current?.lesson.workflow.filter(w => w.status !== "completed") ?? [];
    const activeWorkflowStep = current?.lesson.workflow.find(w => w.status === "not-started")
        ?? current?.lesson.workflow.find(w => w.status !== "completed" && w.status !== "locked")
        ?? null;
    const remainingWorkflowSteps = current?.lesson.workflow.filter(w => w.status !== "completed").length ?? 0;
    const completedWorkflowSteps = current?.lesson.workflow.filter(w => w.status === "completed").length ?? 0;
    const currentStepLabel = activeWorkflowStep?.label ?? (current && remainingWorkflowSteps === 0 ? "Completed" : "Study");
    const nextWorkflowStep = current?.lesson.workflow.find((step, index, steps) => {
        if (!activeWorkflowStep)
            return false;
        const activeIndex = steps.findIndex((candidate) => candidate.id === activeWorkflowStep.id);
        return activeIndex >= 0 && index > activeIndex && step.status !== "completed";
    }) ?? null;
    const progress = getRoadmapProgress(roadmap);
    let estimatedCompletionDate = "Unknown";
    if (progress.estimatedRemainingMinutes > 0) {
        // Phase 5: Real Graduation Date based on historical velocity
        const studiedDays = new Set(completedSessions.map(s => s.date)).size;
        const totalMinutesStudied = completedSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
        const averageDailyMinutes = studiedDays > 0 ? (totalMinutesStudied / studiedDays) : (3 * 60); // Default to 3 hours if no data
        // Ensure we don't divide by zero or have unrealistic expectations
        const safeDailyMinutes = Math.max(30, averageDailyMinutes);
        const daysRemaining = Math.ceil(progress.estimatedRemainingMinutes / safeDailyMinutes);
        estimatedCompletionDate = addDaysToDate(getTodayDateStr(), daysRemaining);
    }
    // Phase 4: Senior Mentor AI
    let whatToStudy = current ? `${currentStepLabel}: ${cleanLessonTitle(current.lesson.title)}` : "Nothing currently pending.";
    let why = current
        ? current.lesson.metadata.why
        : "This is the next logical step in your curriculum.";
    let whatCanWait = nextWorkflowStep && current
        ? `Later: ${nextWorkflowStep.label} - ${cleanLessonTitle(current.lesson.title)}`
        : nextLesson ? `Later: ${cleanLessonTitle(nextLesson.title)}` : "Later: Advanced Production Projects";
    let blocking = "";
    let nextLessonHint = nextLesson ? `Complete your current lesson to unlock ${cleanLessonTitle(nextLesson.title)}.` : "Graduation!";
    // 1. Review Gap Analysis
    if (needingReview.length > 5) {
        blocking = `You have ${needingReview.length} pending reviews. Memory retention is decaying. Clear them before moving on.`;
    }
    // 2. Problem Solving Gap
    const psProgress = progress.problemSolvingProgress;
    const feProgress = progress.frontendProgress;
    if (feProgress.overallCompletion > psProgress.overallCompletion + 20) {
        why = "Your Frontend track is moving much faster than your Problem Solving. We need to balance your algorithmic skills with your framework knowledge.";
        if (suggestedProblem) {
            whatToStudy = `[Catch Up] ${cleanLessonTitle(suggestedProblem.title)}`;
        }
    }
    // 3. Struggle Analysis
    const struggling = roadmap.flatMap(s => s.modules.flatMap(m => m.lessons)).filter(l => l.status === "completed" && l.mastery < 50);
    if (struggling.length > 0 && current) {
        const worst = struggling.sort((a, b) => a.mastery - b.mastery)[0];
        if (worst) {
            why = `You still struggle with ${worst.title} (${worst.mastery}% mastery). Review it before diving deeper into ${current.lesson.title}.`;
        }
    }
    else if (current && current.lesson.status === "needs-review") {
        why = "Spaced repetition says this is due today. Reviewing it now will keep the memory alive and prevent backsliding.";
    }
    else if (current) {
        if (activeWorkflowStep?.id === "mini-project") {
            why = "You've studied the theory, now it's time to solidify it by building a project.";
        }
        else if (activeWorkflowStep?.id === "problem-solving") {
            why = "Applying this concept to algorithmic problems will ensure you deeply understand it.";
        }
        else if (activeWorkflowStep?.id === "exercises") {
            why = "You already learned the concept. Exercises turn it into muscle memory.";
        }
        else if (activeWorkflowStep?.id === "review") {
            why = "Review protects your progress and keeps the lesson available for future steps.";
        }
        else if (activeWorkflowStep?.id === "mock-interview") {
            why = "Mock interviews are the final pressure test before the next lesson unlocks.";
        }
        else {
            why = current.lesson.metadata.why;
        }
    }
    const lockedDueToPrereq = roadmap.flatMap(s => s.modules.flatMap(m => m.lessons)).find(l => l.status === "locked" && l.prerequisites.length > 0);
    if (lockedDueToPrereq && current && !blocking) {
        blocking = `Locked: Complete ${cleanLessonTitle(current.lesson.title)} to unlock ${cleanLessonTitle(lockedDueToPrereq.title)}.`;
    }
    if (current && currentStepLabel && currentLessonTasks.length > 0) {
        const actionableTask = currentLessonTasks.find((step) => step.status === "not-started" || step.status === "locked");
        if (actionableTask) {
            whatToStudy = `${actionableTask.label}: ${cleanLessonTitle(current.lesson.title)}`;
        }
    }
    if (current && activeWorkflowStep?.id === "review") {
        whatCanWait = nextLesson ? `Later: ${cleanLessonTitle(nextLesson.title)}` : whatCanWait;
    }
    return {
        currentLesson: current?.lesson ?? null,
        currentStage: current?.stage ?? null,
        currentTrack: current?.stage.track ?? null,
        nextLesson,
        needingReview,
        suggestedProblem,
        estimatedCompletionDate,
        currentLessonTasks,
        mentorMessages: {
            whatToStudy,
            why,
            whatCanWait,
            blocking,
            nextLesson: nextLessonHint
        }
    };
}
