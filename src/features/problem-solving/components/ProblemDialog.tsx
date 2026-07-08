import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import type { Problem, Difficulty } from "@/types/shared";

interface ProblemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  problem?: Problem | null;
  onSave: (problem: Problem) => void;
}

export function ProblemDialog({ open, onOpenChange, problem, onSave }: ProblemDialogProps) {
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState("");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [status, setStatus] = useState<Problem["status"]>("unsolved");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (problem) {
      setTitle(problem.title);
      setPlatform(problem.platform);
      setTopic(problem.topic);
      setDifficulty(problem.difficulty);
      setStatus(problem.status);
      setNotes(problem.notes || "");
    } else {
      setTitle("");
      setPlatform("LeetCode");
      setTopic("");
      setDifficulty("easy");
      setStatus("unsolved");
      setNotes("");
    }
  }, [problem, open]);

  if (!open) return null;

  const handleSave = () => {
    if (!title.trim() || !platform.trim() || !topic.trim()) return;

    onSave({
      id: problem?.id || crypto.randomUUID(),
      title: title.trim(),
      platform: platform.trim(),
      topic: topic.trim(),
      difficulty,
      status,
      notes: notes.trim(),
      solvedAt: status === "solved" ? (problem?.solvedAt || new Date().toISOString()) : undefined,
    });
    onOpenChange(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-[425px] rounded-xl border border-border bg-surface shadow-lg">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="text-lg font-semibold text-ink-primary">{problem ? "تعديل المسألة" : "إضافة مسألة"}</h2>
          <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="h-8 w-8 text-ink-tertiary">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid gap-4 p-4">
          <div className="grid gap-1">
            <label className="text-xs font-medium text-ink-secondary">اسم المسألة</label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="مثال: Two Sum" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label className="text-xs font-medium text-ink-secondary">المنصة</label>
              <Input value={platform} onChange={e => setPlatform(e.target.value)} placeholder="LeetCode, HackerRank" />
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-medium text-ink-secondary">الموضوع (Topic)</label>
              <Input value={topic} onChange={e => setTopic(e.target.value)} placeholder="Arrays, Hash Tables" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label className="text-xs font-medium text-ink-secondary">الصعوبة</label>
              <select 
                value={difficulty} 
                onChange={(e: any) => setDifficulty(e.target.value)}
                className="flex h-9 w-full items-center justify-between rounded-md border border-border bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option className="bg-surface" value="easy">Easy</option>
                <option className="bg-surface" value="medium">Medium</option>
                <option className="bg-surface" value="hard">Hard</option>
              </select>
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-medium text-ink-secondary">الحالة</label>
              <select 
                value={status} 
                onChange={(e: any) => setStatus(e.target.value)}
                className="flex h-9 w-full items-center justify-between rounded-md border border-border bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option className="bg-surface" value="unsolved">لم تُحل</option>
                <option className="bg-surface" value="solved">محلولة</option>
                <option className="bg-surface" value="review">بحاجة لمراجعة</option>
              </select>
            </div>
          </div>
          <div className="grid gap-1">
            <label className="text-xs font-medium text-ink-secondary">ملاحظات (تعلمت إيه من المسألة؟)</label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="O(n) time complexity by using a hash map..." className="resize-none" rows={3} />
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
