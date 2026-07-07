"use client";

import { useState, useEffect } from "react";
import { Clock, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { DifficultyBadge } from "@/components/shared/DifficultyBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { NoteService } from "@/lib/services/notes";
import { cn } from "@/lib/utils";
import type { Lesson, LessonStatus, Note } from "@/types/shared";

const editableStatuses: { value: LessonStatus; label: string }[] = [
  { value: "not-started", label: "لم يبدأ" },
  { value: "in-progress", label: "قيد الدراسة" },
  { value: "completed", label: "مكتمل" },
  { value: "needs-review", label: "مراجعة" },
];

export function LessonItem({
  lesson,
  onStatusChange,
}: {
  lesson: Lesson;
  onStatusChange: (lessonId: string, status: LessonStatus) => void;
}) {
  const isLocked = lesson.status === "locked";
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasNote, setHasNote] = useState(false);

  useEffect(() => {
    let cancelled = false;
    NoteService.getNoteForLesson(lesson.id).then((note) => {
      if (!cancelled && note) {
        setNoteContent(note.body);
        setHasNote(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [lesson.id]);

  const saveNote = async () => {
    setIsSaving(true);
    await NoteService.saveNoteForLesson(lesson.id, `Notes for ${lesson.title}`, noteContent);
    setHasNote(!!noteContent.trim());
    setIsSaving(false);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-raised/50 p-3",
        isLocked && "opacity-60"
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-ink-primary">{lesson.title}</p>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-ink-tertiary">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {lesson.estimatedMinutes} min
            </span>
            {(lesson.notes || hasNote) && (
              <span className="flex items-center gap-1 text-brand">
                <FileText className="h-3 w-3" />
                بها Notes
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <DifficultyBadge difficulty={lesson.difficulty} />
          <StatusBadge status={lesson.status} />
          {!isLocked && (
            <>
              <select
                value={lesson.status === "unlocked" ? "not-started" : lesson.status}
                onChange={(event) => onStatusChange(lesson.id, event.target.value as LessonStatus)}
                className="rounded-md border border-border bg-surface px-2 py-1 text-[11px] text-ink-secondary"
                aria-label="تغيير حالة Lesson"
              >
                {editableStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsNotesOpen(!isNotesOpen)}
                className="h-7 w-7"
              >
                {isNotesOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </>
          )}
        </div>
      </div>

      {isNotesOpen && !isLocked && (
        <div className="mt-3 flex flex-col gap-2 border-t border-border-subtle pt-3">
          <Textarea
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="اكتب ملاحظاتك حول هذا الدرس هنا..."
            className="min-h-[100px] text-sm"
          />
          <div className="flex justify-end">
            <Button size="sm" onClick={saveNote} disabled={isSaving}>
              {isSaving ? "جاري الحفظ..." : "حفظ الملاحظات"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
