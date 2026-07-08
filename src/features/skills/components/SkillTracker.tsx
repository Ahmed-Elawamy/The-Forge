"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { storage } from "@/lib/services/storage";
import type { SkillTopic, SkillCategory } from "@/types/shared";

interface SkillTrackerProps {
  category: SkillCategory;
  defaultTopics: string[];
}

export function SkillTracker({ category, defaultTopics }: SkillTrackerProps) {
  const [topics, setTopics] = useState<SkillTopic[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    storage.getSkills().then(allSkills => {
      const categorySkills = allSkills.filter(s => s.category === category);
      
      if (categorySkills.length === 0 && defaultTopics.length > 0) {
        // Initialize this category
        const initial: SkillTopic[] = defaultTopics.map(title => ({
          id: crypto.randomUUID(),
          title,
          category,
          status: "not-started"
        }));
        const updated = [...allSkills, ...initial];
        storage.saveSkills(updated).then(() => {
          setTopics(initial);
          setIsLoading(false);
        });
      } else {
        // Sort to preserve original default order if possible, else just use as is
        const sorted = [...categorySkills].sort((a, b) => {
          const idxA = defaultTopics.indexOf(a.title);
          const idxB = defaultTopics.indexOf(b.title);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          return 0;
        });
        setTopics(sorted);
        setIsLoading(false);
      }
    });
  }, [category, defaultTopics]);

  const toggleStatus = async (topic: SkillTopic) => {
    const nextStatus: Record<SkillTopic["status"], SkillTopic["status"]> = {
      "not-started": "in-progress",
      "in-progress": "completed",
      "completed": "not-started",
    };

    const newStatus = nextStatus[topic.status];
    const updatedTopic = { ...topic, status: newStatus };
    const updatedTopics = topics.map(t => t.id === topic.id ? updatedTopic : t);
    setTopics(updatedTopics);

    const allSkills = await storage.getSkills();
    const updatedAll = allSkills.map(s => s.id === topic.id ? updatedTopic : s);
    await storage.saveSkills(updatedAll);
  };

  const getStatusIcon = (status: SkillTopic["status"]) => {
    if (status === "completed") return <CheckCircle2 className="h-5 w-5 text-success" />;
    if (status === "in-progress") return <Clock className="h-5 w-5 text-warning" />;
    return <Circle className="h-5 w-5 text-ink-tertiary" />;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader><CardTitle className="h-6 w-32 animate-pulse rounded bg-surface-hover" /></CardHeader>
        <CardContent className="flex flex-col gap-3">
          {[1,2,3,4,5].map(i => <div key={i} className="h-12 animate-pulse rounded-lg bg-surface-hover" />)}
        </CardContent>
      </Card>
    );
  }

  const completed = topics.filter(t => t.status === "completed").length;
  const progress = topics.length === 0 ? 0 : Math.round((completed / topics.length) * 100);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>التقدم</CardTitle>
          <span className="tabular-mono text-sm font-semibold text-ink-primary">{progress}%</span>
        </div>
        <Progress value={progress} className="mt-2 h-2" />
      </CardHeader>
      <CardContent className="grid gap-2">
        {topics.map(topic => (
          <div 
            key={topic.id}
            onClick={() => toggleStatus(topic)}
            className="flex cursor-pointer items-center justify-between rounded-lg border border-border-subtle bg-surface-raised/50 px-4 py-3 transition-colors hover:bg-surface-hover"
          >
            <span className={`text-sm font-medium ${topic.status === "completed" ? "text-ink-secondary line-through opacity-70" : "text-ink-primary"}`}>
              {topic.title}
            </span>
            <div className="flex items-center gap-2">
              {topic.status === "in-progress" && <span className="text-[10px] font-medium text-warning">قيد التنفيذ</span>}
              {getStatusIcon(topic.status)}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
