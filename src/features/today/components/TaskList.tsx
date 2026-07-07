"use client";

import { Check, Clock, Plus, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryBadge } from "@/features/today/components/CategoryBadge";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import { cn } from "@/lib/utils";
import type { DailyTask, TaskCategory } from "@/features/today/types";
import { useState } from "react";

export function TaskList() {
  const { value: tasks, setValue: setTasks } = usePersistentState<DailyTask[]>(
    "today-tasks",
    []
  );

  const [newTaskTitle, setNewTaskTitle] = useState("");

  const toggleTask = (id: string) => {
    setTasks((prev: DailyTask[]) =>
      prev.map((task) => (task.id === id ? { ...task, isDone: !task.isDone } : task))
    );
  };

  const deleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTasks((prev: DailyTask[]) => prev.filter((task) => task.id !== id));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: DailyTask = {
      id: `task-${Date.now()}`,
      title: newTaskTitle.trim(),
      category: "practice",
      estimatedMinutes: 30,
      isDone: false,
    };

    setTasks((prev: DailyTask[]) => [...prev, newTask]);
    setNewTaskTitle("");
  };

  const doneCount = tasks.filter((t) => t.isDone).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>مهام اليوم</CardTitle>
            <CardDescription>
              {doneCount} من {tasks.length} مكتمل
            </CardDescription>
          </div>
          <span className="tabular-mono text-sm font-semibold text-ink-primary">{pct}%</span>
        </div>
        <Progress value={pct} className="mt-2" />
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <form onSubmit={addTask} className="flex gap-2">
          <Input 
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="أضف مهمة جديدة..."
            className="flex-1"
          />
          <Button type="submit" size="icon" variant="secondary">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        <div className="flex flex-col gap-2">
          <AnimatePresence>
            {tasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className={cn(
                  "group flex items-center gap-3 rounded-lg border border-border-subtle bg-surface-raised/50 p-3 text-left transition-colors hover:bg-surface-hover",
                  task.isDone && "opacity-60"
                )}
                onClick={() => toggleTask(task.id)}
                role="button"
                tabIndex={0}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                    task.isDone ? "border-success bg-success text-canvas" : "border-border text-transparent"
                  )}
                >
                  <motion.span initial={false} animate={{ scale: task.isDone ? 1 : 0 }}>
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </motion.span>
                </span>

                <span
                  className={cn(
                    "min-w-0 flex-1 truncate text-[13px] font-medium text-ink-primary",
                    task.isDone && "line-through"
                  )}
                >
                  {task.title}
                </span>

                <span className="flex shrink-0 items-center gap-1 text-[11px] text-ink-tertiary">
                  <Clock className="h-3 w-3" />
                  {task.estimatedMinutes}m
                </span>

                <CategoryBadge category={task.category} />

                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={(e) => deleteTask(task.id, e)}
                >
                  <Trash2 className="h-3 w-3 text-ink-tertiary hover:text-danger" />
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {tasks.length === 0 && (
            <div className="py-6 text-center text-sm text-ink-tertiary">
              لا توجد مهام اليوم. أضف مهمة جديدة للبدء.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
