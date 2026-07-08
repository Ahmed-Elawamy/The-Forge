import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import type { Project } from "@/types/shared";

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project?: Project | null;
  onSave: (project: Project) => void;
}

export function ProjectDialog({ open, onOpenChange, project, onSave }: ProjectDialogProps) {
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<Project["status"]>("not-started");
  const [progress, setProgress] = useState("0");
  const [techString, setTechString] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (project) {
      setTitle(project.title);
      setStatus(project.status);
      setProgress(project.progress.toString());
      setTechString(project.technologies.join(", "));
      setNotes(project.notes || "");
    } else {
      setTitle("");
      setStatus("not-started");
      setProgress("0");
      setTechString("");
      setNotes("");
    }
  }, [project, open]);

  if (!open) return null;

  const handleSave = () => {
    if (!title.trim()) return;

    const parsedProgress = parseInt(progress, 10);
    const safeProgress = isNaN(parsedProgress) ? 0 : Math.min(100, Math.max(0, parsedProgress));

    onSave({
      id: project?.id || crypto.randomUUID(),
      title: title.trim(),
      status,
      progress: safeProgress,
      technologies: techString.split(",").map(t => t.trim()).filter(Boolean),
      notes: notes.trim(),
      completedAt: status === "completed" ? (project?.completedAt || new Date().toISOString()) : undefined,
    });
    onOpenChange(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[425px] rounded-xl border border-border bg-surface shadow-lg">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="text-lg font-semibold text-ink-primary">{project ? "تعديل المشروع" : "مشروع جديد"}</h2>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="h-8 w-8 text-ink-tertiary">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid gap-4 p-4">
          <div className="grid gap-1">
            <label className="text-xs font-medium text-ink-secondary">اسم المشروع</label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="مثال: EngineerOS" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label className="text-xs font-medium text-ink-secondary">الحالة</label>
              <select 
                value={status} 
                onChange={(e: any) => setStatus(e.target.value)}
                className="flex h-9 w-full items-center justify-between rounded-md border border-border bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option className="bg-surface" value="not-started">لم يبدأ</option>
                <option className="bg-surface" value="in-progress">قيد التنفيذ</option>
                <option className="bg-surface" value="completed">مكتمل</option>
              </select>
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-medium text-ink-secondary">التقدم (%)</label>
              <Input type="number" min="0" max="100" value={progress} onChange={e => setProgress(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-1">
            <label className="text-xs font-medium text-ink-secondary">التقنيات (مفصولة بفاصلة)</label>
            <Input value={techString} onChange={e => setTechString(e.target.value)} placeholder="React, TypeScript, Tailwind" />
          </div>
          <div className="grid gap-1">
            <label className="text-xs font-medium text-ink-secondary">ملاحظات</label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="ملاحظات حول الهيكلة أو المتطلبات..." className="resize-none" rows={3} />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border p-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>إلغاء</Button>
          <Button onClick={handleSave}>حفظ</Button>
        </div>
      </div>
    </div>
  );
}
