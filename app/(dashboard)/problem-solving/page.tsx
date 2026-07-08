"use client";

import { useState, useEffect } from "react";
import { Code2, Plus, Target, CheckCircle2, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProblemList } from "@/features/problem-solving/components/ProblemList";
import { ProblemDialog } from "@/features/problem-solving/components/ProblemDialog";
import { storage } from "@/lib/services/storage";
import { AchievementService } from "@/lib/services/achievements";
import type { Problem } from "@/types/shared";

export default function ProblemSolvingPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    storage.getProblems().then(data => {
      setProblems(data);
      setIsLoading(false);
    });
  }, []);

  const handleSave = async (problem: Problem) => {
    const isNew = !problems.some(p => p.id === problem.id);
    const updated = isNew ? [...problems, problem] : problems.map(p => p.id === problem.id ? problem : p);
    
    setProblems(updated);
    await storage.saveProblems(updated);
    
    if (problem.status === "solved") {
      await AchievementService.evaluateAchievements();
    }
  };

  const handleDelete = async (id: string) => {
    const updated = problems.filter(p => p.id !== id);
    setProblems(updated);
    await storage.saveProblems(updated);
  };

  const openNew = () => {
    setEditingProblem(null);
    setIsDialogOpen(true);
  };

  const openEdit = (problem: Problem) => {
    setEditingProblem(problem);
    setIsDialogOpen(true);
  };

  const total = problems.length;
  const solved = problems.filter(p => p.status === "solved").length;
  const review = problems.filter(p => p.status === "review").length;

  return (
    <AppShell 
      title="حل المشكلات" 
      subtitle="تتبع مسائل الخوارزميات وهياكل البيانات." 
      showRightPanel={false}
      headerAction={
        <Button onClick={openNew} size="sm">
          <Plus className="mr-2 h-4 w-4" /> إضافة مسألة
        </Button>
      }
    >
      <div className="mb-6 grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-1 p-4">
            <Target className="h-5 w-5 text-brand mb-1" />
            <span className="text-2xl font-semibold tabular-mono text-ink-primary">{total}</span>
            <span className="text-xs text-ink-secondary">إجمالي المسائل</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-1 p-4">
            <CheckCircle2 className="h-5 w-5 text-success mb-1" />
            <span className="text-2xl font-semibold tabular-mono text-ink-primary">{solved}</span>
            <span className="text-xs text-ink-secondary">تم حلها</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-1 p-4">
            <RotateCcw className="h-5 w-5 text-warning mb-1" />
            <span className="text-2xl font-semibold tabular-mono text-ink-primary">{review}</span>
            <span className="text-xs text-ink-secondary">للمراجعة</span>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="h-64 animate-pulse rounded-xl bg-surface-hover" />
      ) : (
        <ProblemList 
          problems={problems} 
          onEdit={openEdit} 
          onDelete={handleDelete} 
        />
      )}

      <ProblemDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        problem={editingProblem}
        onSave={handleSave}
      />
    </AppShell>
  );
}
