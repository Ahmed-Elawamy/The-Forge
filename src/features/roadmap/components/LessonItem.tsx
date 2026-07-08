"use client";

import { useState, useEffect } from "react";
import { Clock, FileText, ChevronDown, ChevronUp, Check, Lock, RotateCcw } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { NoteService } from "@/lib/services/notes";
import { cn } from "@/lib/utils";
import type { Lesson, LessonStatus, WorkflowStepType } from "@/types/shared";

const editableStatuses: { value: LessonStatus; label: string }[] = [
  { value: "not-started", label: "لم يبدأ" },
  { value: "in-progress", label: "قيد الدراسة" },
  { value: "completed", label: "مكتمل" },
  { value: "needs-review", label: "مراجعة" },
];

export interface LessonItemProps {
  lesson: Lesson;
  onStatusChange: (lessonId: string, status: LessonStatus) => void;
  onWorkflowStepComplete: (lessonId: string, stepId: WorkflowStepType) => void;
  onCompleteReview: (lessonId: string) => void;
  onPostponeReview: (lessonId: string) => void;
}

export function LessonItem({
  lesson,
  onStatusChange,
  onWorkflowStepComplete,
  onCompleteReview,
  onPostponeReview,
}: LessonItemProps) {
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
        "flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-raised/50 p-4 transition-all duration-200",
        isLocked && "opacity-60"
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-ink-primary">{lesson.title}</p>
          
          {/* Estimated vs Actual Hours */}
          <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-ink-tertiary">
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              مقدر: {lesson.estimatedHours}h
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 animate-pulse" />
              فعلي: {lesson.actualHours}h
            </span>
            {lesson.actualHours > 0 && (
              <span className={cn(
                "px-1.5 py-0.5 rounded-[4px] text-[10px] font-medium leading-none",
                lesson.actualHours <= lesson.estimatedHours 
                  ? "bg-success/15 text-success border border-success/20" 
                  : "bg-warning/15 text-warning border border-warning/20"
              )}>
                {lesson.actualHours <= lesson.estimatedHours 
                  ? "ضمن التقدير" 
                  : `تجاوز بـ ${(lesson.actualHours - lesson.estimatedHours).toFixed(1)}h`}
              </span>
            )}
            {hasNote && (
              <span className="flex items-center gap-1 text-brand">
                <FileText className="h-3 w-3" />
                بها Notes
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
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

      {/* Interactive Workflow Steps */}
      {!isLocked && (
        <div className="mt-3 border-t border-border-subtle pt-3">
          <p className="text-[11px] font-medium text-ink-secondary mb-2">خطوات التعلم (Workflow Steps):</p>
          <div className="flex flex-wrap gap-2">
            {lesson.workflow?.map((step) => {
              const isCompleted = step.status === "completed";
              const isStepLocked = step.status === "locked";
              const isNotStarted = step.status === "not-started";

              return (
                <button
                  key={step.id}
                  disabled={isStepLocked || isCompleted}
                  onClick={() => onWorkflowStepComplete(lesson.id, step.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium border transition-all duration-150",
                    isCompleted && "bg-success/10 text-success border-success/30 cursor-default",
                    isNotStarted && "bg-brand/10 text-brand border-brand/30 hover:bg-brand/20 cursor-pointer shadow-sm hover:scale-[1.02]",
                    isStepLocked && "bg-surface text-ink-tertiary border-border-subtle cursor-not-allowed opacity-50"
                  )}
                  title={isStepLocked ? "هذه الخطوة مغلقة حالياً" : isCompleted ? "تمت خطوة الدراسة هذه" : "اضغط لإكمال خطوة الدراسة"}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3 stroke-[3px]" />
                  ) : isStepLocked ? (
                    <Lock className="h-3 w-3" />
                  ) : (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-brand"></span>
                    </span>
                  )}
                  <span>{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Spaced Repetition Due Alert */}
      {lesson.status === "needs-review" && (
        <div className="mt-3 flex flex-col gap-2.5 rounded-lg border border-warning/30 bg-warning/5 p-3 animate-pulse-subtle">
          <div className="flex items-center gap-2 text-warning text-[12px] font-semibold">
            <RotateCcw className="h-4 w-4 animate-spin-slow" />
            <span>مراجعة مستحقة (التكرار #{lesson.reviewIteration})</span>
            {lesson.reviewDate && (
              <span className="text-[10px] text-ink-tertiary font-normal">تاريخ الاستحقاق: {lesson.reviewDate}</span>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="bg-warning hover:bg-warning/80 text-canvas font-medium text-[11px] h-8 px-4"
              onClick={() => onCompleteReview(lesson.id)}
            >
              إكمال المراجعة
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-warning/30 hover:bg-warning/10 text-warning font-medium text-[11px] h-8 px-4"
              onClick={() => onPostponeReview(lesson.id)}
            >
              تأجيل (يوم واحد)
            </Button>
          </div>
        </div>
      )}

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
