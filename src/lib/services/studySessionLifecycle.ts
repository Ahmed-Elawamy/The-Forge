import type { PomodoroEngineState, StudySession } from "@/types/shared";

export function getStudySessionIdentity(session: Pick<StudySession, "id" | "sessionId" | "focusCycleId">) {
  if (session.focusCycleId) {
    return `focusCycleId:${session.focusCycleId}`;
  }

  if (session.sessionId) {
    return `sessionId:${session.sessionId}`;
  }

  return `id:${session.id}`;
}

export function dedupeStudySessions(sessions: StudySession[]): StudySession[] {
  const seen = new Set<string>();
  const next: StudySession[] = [];

  for (const session of sessions) {
    const key = getStudySessionIdentity(session);
    if (seen.has(key)) continue;
    seen.add(key);
    next.push(session);
  }

  return next;
}

export function appendStudySession(existing: StudySession[], session: StudySession): StudySession[] {
  return dedupeStudySessions([...existing, session]);
}

export function createFocusCycleId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createCompletedStudySession(params: {
  state: Pick<
    PomodoroEngineState,
    "currentLessonId" | "currentLessonTitle" | "currentStageId" | "currentStageTitle" | "currentModuleId" | "currentModuleTitle" | "sessionLengthSeconds"
  >;
  endedAt: Date;
  focusCycleId: string;
  sessionId?: string;
  status?: "completed" | "stopped";
}): StudySession | null {
  const { state, endedAt, focusCycleId } = params;

  if (!state.currentLessonId || !state.currentStageId || !state.currentModuleId || !state.currentLessonTitle) {
    return null;
  }

  const durationMinutes = Math.max(1, Math.round(state.sessionLengthSeconds / 60));
  const startedAt = new Date(endedAt.getTime() - durationMinutes * 60 * 1000);
  const sessionId = params.sessionId ?? `session-${focusCycleId}`;

  return {
    id: sessionId,
    sessionId,
    focusCycleId,
    date: `${endedAt.getFullYear()}-${String(endedAt.getMonth() + 1).padStart(2, "0")}-${String(endedAt.getDate()).padStart(2, "0")}`,
    startTime: startedAt.toISOString(),
    endTime: endedAt.toISOString(),
    durationMinutes,
    stageId: state.currentStageId,
    stageTitle: state.currentStageTitle ?? state.currentStageId,
    moduleId: state.currentModuleId,
    moduleTitle: state.currentModuleTitle ?? state.currentModuleId,
    lessonId: state.currentLessonId,
    lessonTitle: state.currentLessonTitle,
    notes: undefined,
    status: params.status ?? "completed",
  };
}

