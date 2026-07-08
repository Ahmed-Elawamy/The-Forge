"use client";

import { useEffect, useState } from "react";
import { X, Save, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NoteService } from "@/lib/services/notes";
import type { Note, Stage } from "@/types/shared";

interface NoteFormProps {
  /** If provided, the form is in edit mode */
  note?: Note;
  /** Pre-selected lesson linkage (from Learning page) */
  defaultContext?: {
    lessonId?: string;
    lessonTitle?: string;
    moduleId?: string;
    moduleTitle?: string;
    stageId?: string;
    stageTitle?: string;
  };
  roadmap: Stage[];
  onSaved: (note: Note) => void;
  onCancel: () => void;
}

export function NoteForm({ note, defaultContext, roadmap, onSaved, onCancel }: NoteFormProps) {
  const isEdit = !!note;

  const [title, setTitle] = useState(note?.title ?? "");
  const [body, setBody] = useState(note?.body ?? "");
  const [tagsInput, setTagsInput] = useState(note?.tags?.join(", ") ?? "");
  const [pinned, setPinned] = useState(note?.pinned ?? false);
  const [favorite, setFavorite] = useState(note?.favorite ?? false);

  // Lesson linkage
  const [stageId, setStageId] = useState(note?.stageId ?? defaultContext?.stageId ?? "");
  const [moduleId, setModuleId] = useState(note?.moduleId ?? defaultContext?.moduleId ?? "");
  const [lessonId, setLessonId] = useState(note?.lessonId ?? defaultContext?.lessonId ?? "");

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Derive available modules and lessons from selected stage/module
  const selectedStage = roadmap.find((s) => s.id === stageId);
  const selectedModule = selectedStage?.modules.find((m) => m.id === moduleId);
  const selectedLesson = selectedModule?.lessons.find((l) => l.id === lessonId);

  // Reset module/lesson when stage changes
  useEffect(() => {
    if (!selectedStage?.modules.find((m) => m.id === moduleId)) {
      setModuleId("");
      setLessonId("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId]);

  // Reset lesson when module changes
  useEffect(() => {
    if (!selectedModule?.lessons.find((l) => l.id === lessonId)) {
      setLessonId("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId]);

  const handleSave = async () => {
    if (!title.trim()) { setError("عنوان الملاحظة مطلوب."); return; }
    setIsSaving(true);
    setError("");

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const context = {
      stageId: stageId || undefined,
      stageTitle: selectedStage?.title || undefined,
      moduleId: moduleId || undefined,
      moduleTitle: selectedModule?.title || undefined,
      lessonId: lessonId || undefined,
      lessonTitle: selectedLesson?.title || undefined,
    };

    try {
      if (isEdit) {
        await NoteService.updateNote(note.id, { title, body, tags, pinned, favorite, ...context });
        onSaved({ ...note, title, body, tags, pinned, favorite, ...context, updatedAt: new Date().toISOString() });
      } else {
        const created = await NoteService.saveNote({ title, body, tags, pinned, favorite, ...context });
        onSaved(created);
      }
    } catch {
      setError("حدث خطأ أثناء الحفظ.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="border-brand/20 shadow-glow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>{isEdit ? "تعديل الملاحظة" : "ملاحظة جديدة"}</CardTitle>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-ink-secondary">العنوان *</label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان الملاحظة..."
            className="text-sm"
          />
        </div>

        {/* Body */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-ink-secondary">المحتوى</label>
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="اكتب ملاحظاتك هنا..."
            className="min-h-[120px] resize-y text-sm leading-relaxed"
          />
        </div>

        {/* Tags */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-medium text-ink-secondary">الوسوم (Tags) — مفصولة بفاصلة</label>
          <Input
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="javascript, closures, async..."
            className="text-sm"
          />
        </div>

        {/* Lesson linkage */}
        <div className="rounded-lg border border-border-subtle bg-surface-raised/50 p-3">
          <p className="mb-2.5 text-[11px] font-medium text-ink-secondary">ربط بدرس (اختياري)</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {/* Stage */}
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-ink-secondary focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <option value="">— المرحلة —</option>
              {roadmap.map((s) => (
                <option key={s.id} value={s.id}>{s.title.split("—")[0]?.trim()}</option>
              ))}
            </select>

            {/* Module */}
            <select
              value={moduleId}
              onChange={(e) => setModuleId(e.target.value)}
              disabled={!selectedStage}
              className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-ink-secondary focus:outline-none focus:ring-1 focus:ring-brand disabled:opacity-50"
            >
              <option value="">— الوحدة —</option>
              {selectedStage?.modules.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>

            {/* Lesson */}
            <select
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              disabled={!selectedModule}
              className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-ink-secondary focus:outline-none focus:ring-1 focus:ring-brand disabled:opacity-50"
            >
              <option value="">— الدرس —</option>
              {selectedModule?.lessons
                .filter((l) => l.status !== "locked")
                .map((l) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
            </select>
          </div>
        </div>

        {/* Flags */}
        <div className="flex items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2 text-[12px] text-ink-secondary">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-brand"
            />
            📌 تثبيت
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[12px] text-ink-secondary">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-warning"
            />
            ⭐ مفضلة
          </label>
        </div>

        {error && <p className="text-[12px] text-danger">{error}</p>}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-border-subtle pt-3">
          <Button variant="ghost" size="sm" onClick={onCancel}>إلغاء</Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <><Loader2 className="h-3.5 w-3.5 animate-spin" /> جاري الحفظ...</>
            ) : (
              <><Save className="h-3.5 w-3.5" /> {isEdit ? "تحديث" : "حفظ"}</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
