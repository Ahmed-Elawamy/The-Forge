"use client";

import { useEffect, useState } from "react";
import { BookOpen, Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { storage } from "@/lib/services/storage";
import { useStorageRevision } from "@/lib/hooks/useStorageRevision";
import { toLocalDateKey } from "@/lib/services/studySessionMetrics";
import type { StudySession } from "@/types/shared";

export function StudyLog() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const revision = useStorageRevision(["study-sessions"]);

  useEffect(() => {
    let cancelled = false;
    storage.getStudySessions().then((allSessions) => {
      if (!cancelled) {
        const today = toLocalDateKey(new Date());
        const todaySessions = allSessions.filter((s) => s.date === today && s.status === "completed");
        setSessions(todaySessions.reverse()); // Most recent first
      }
    });
    return () => {
      cancelled = true;
    };
  }, [revision]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>سجل دراسة اليوم</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {sessions.length === 0 ? (
          <div className="py-4 text-center text-sm text-ink-tertiary">
            لم تقم بأي جلسات دراسة اليوم.
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-raised/50 p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-surface-hover text-brand">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-ink-primary">{session.lessonTitle}</p>
                  <p className="text-xs text-ink-tertiary">{session.moduleTitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-sm font-medium text-ink-primary">
                <Clock className="h-4 w-4 text-ink-tertiary" />
                {session.durationMinutes}m
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
