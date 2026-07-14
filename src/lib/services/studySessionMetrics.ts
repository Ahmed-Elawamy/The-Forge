import type { StudySession } from "@/types/shared";
import { dedupeStudySessions } from "@/lib/services/studySessionLifecycle";

export function isCompletedStudySession(session: StudySession): boolean {
  return session.status === "completed";
}

export function getCompletedStudySessions(sessions: StudySession[]): StudySession[] {
  return dedupeStudySessions(sessions.filter(isCompletedStudySession));
}

export function sumStudyMinutes(sessions: StudySession[]): number {
  return sessions.reduce((total, session) => total + session.durationMinutes, 0);
}

export function sumStudyHours(sessions: StudySession[]): number {
  return Number((sumStudyMinutes(sessions) / 60).toFixed(1));
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
