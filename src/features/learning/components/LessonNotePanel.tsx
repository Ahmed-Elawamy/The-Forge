"use client";

import { useEffect, useState, useCallback } from "react";
import { FileText, Save, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { NoteService } from "@/lib/services/notes";
import type { Stage, Module, Lesson, Note } from "@/types/shared";

interface LessonNotePanelProps {
  stage: Stage;
  module: Module;
  lesson: Lesson;
}

export function LessonNotePanel({ stage, module, lesson }: LessonNotePanelProps) {
  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  // Load existing note for this lesson
  const loadNote = useCallback(async () => {
    const existing = await NoteService.getNoteForLesson(lesson.id);
    if (existing) {
      setNote(existing);
      setTitle(existing.title);
      setBody(existing.body);
      setSavedAt(existing.updatedAt);
    } else {
      setNote(null);
      setTitle(`Notes — ${lesson.title}`);
      setBody("");
      setSavedAt(null);
    }
  }, [lesson.id]);

  useEffect(() => {
    loadNote();
  }, [loadNote]);

  const handleSave = async () => {
    if (!body.trim() && !title.trim()) return;
    setIsSaving(true);
    try {
      await NoteService.saveNoteForLesson(lesson.id, title || `Notes — ${lesson.title}`, body, {
        lessonTitle: lesson.title,
        moduleId: module.id,
        moduleTitle: module.title,
        stageId: stage.id,
        stageTitle: stage.title,
      });
      setSavedAt(new Date().toISOString());
      // Refresh to get the stored id
      const refreshed = await NoteService.getNoteForLesson(lesson.id);
      if (refreshed) setNote(refreshed);
    } finally {
      setIsSaving(false);
    }
  };

  const formattedSavedAt = savedAt
    ? new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" }).format(new Date(savedAt))
    : null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-brand" />
            <CardTitle>ملاحظات الدرس</CardTitle>
          </div>
          {formattedSavedAt && (
            <span className="text-[10px] text-ink-tertiary">آخر حفظ: {formattedSavedAt}</span>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="عنوان الملاحظة..."
          className="text-sm font-medium"
        />
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="اكتب ملاحظاتك، مفاهيم مهمة، أسئلة، أو أي شيء تريد تذكره..."
          className="min-h-[140px] resize-y text-sm leading-relaxed"
        />
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-ink-tertiary">
            {note ? "✓ مرتبطة بالدرس تلقائياً في صفحة الملاحظات" : "ستُحفظ وتظهر في صفحة الملاحظات"}
          </span>
          <Button size="sm" onClick={handleSave} disabled={isSaving || (!body.trim() && !title.trim())}>
            {isSaving ? (
              <><Loader2 className="h-3.5 w-3.5 animate-spin" /> جاري الحفظ...</>
            ) : (
              <><Save className="h-3.5 w-3.5" /> حفظ</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
