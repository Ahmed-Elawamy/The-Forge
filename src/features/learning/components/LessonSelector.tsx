"use client";

import { ChevronRight, Lock, Circle, CircleDot, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Stage, Module, Lesson } from "@/types/shared";

interface LessonEntry {
  lesson: Lesson;
  module: Module;
  stage: Stage;
}

interface LessonSelectorProps {
  roadmap: Stage[];
  selectedLessonId: string | null;
  onSelect: (entry: LessonEntry) => void;
}

const statusIcon = (status: Lesson["status"]) => {
  switch (status) {
    case "completed": return <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />;
    case "in-progress": return <CircleDot className="h-3.5 w-3.5 text-warning shrink-0" />;
    case "needs-review": return <CircleDot className="h-3.5 w-3.5 text-warning shrink-0" />;
    case "locked": return <Lock className="h-3 w-3 text-ink-tertiary shrink-0" />;
    default: return <Circle className="h-3.5 w-3.5 text-ink-tertiary shrink-0" />;
  }
};

export function LessonSelector({ roadmap, selectedLessonId, onSelect }: LessonSelectorProps) {
  const frontendStages = roadmap.filter(s => s.track === "frontend");
  const csStages = roadmap.filter(s => s.track === "computer-science");
  const psStages = roadmap.filter(s => s.track === "problem-solving");

  const renderStages = (stages: Stage[]) => stages.map((stage) => (
    <div key={stage.id} className="mb-4">
      {/* Stage header */}
      <div className="mb-2 flex items-center gap-1.5 px-1">
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-ink-tertiary" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-tertiary">
          {stage.title.split("—")[0]?.trim()}
        </span>
      </div>

      {/* Modules + lessons */}
      <div className="flex flex-col gap-3">
        {stage.modules.map((mod) => (
          <div key={mod.id}>
            <p className="mb-1.5 px-2 text-[11px] font-medium text-ink-secondary">{mod.title}</p>
            <div className="flex flex-col gap-0.5">
              {mod.lessons.map((lesson) => {
                const isSelected = lesson.id === selectedLessonId;
                const isLocked = lesson.status === "locked";

                return (
                  <button
                    key={lesson.id}
                    disabled={isLocked}
                    onClick={() => onSelect({ lesson, module: mod, stage })}
                    className={cn(
                      "group flex items-center gap-2 rounded-lg px-3 py-2 text-left text-[12px] transition-all duration-150",
                      isSelected
                        ? "bg-brand/15 text-brand shadow-sm ring-1 ring-brand/30"
                        : !isLocked
                        ? "text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                        : "cursor-not-allowed text-ink-tertiary opacity-50"
                    )}
                  >
                    {statusIcon(lesson.status)}
                    <span className="min-w-0 flex-1 truncate">{lesson.title}</span>
                    {lesson.completionPercentage > 0 && lesson.completionPercentage < 100 && (
                      <span className="shrink-0 tabular-mono text-[10px] text-ink-tertiary">
                        {lesson.completionPercentage}%
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  ));

  return (
    <div className="flex flex-col gap-6">
      {frontendStages.length > 0 && (
        <div>
          <div className="mb-3 border-b border-border-subtle pb-2">
            <span className="text-xs font-bold text-ink-primary">Frontend Engineering</span>
          </div>
          {renderStages(frontendStages)}
        </div>
      )}

      {csStages.length > 0 && (
        <div>
          <div className="mb-3 border-b border-border-subtle pb-2">
            <span className="text-xs font-bold text-ink-primary">Computer Science</span>
          </div>
          {renderStages(csStages)}
        </div>
      )}

      {psStages.length > 0 && (
        <div>
          <div className="mb-3 border-b border-border-subtle pb-2">
            <span className="text-xs font-bold text-ink-primary">Problem Solving</span>
          </div>
          {renderStages(psStages)}
        </div>
      )}
    </div>
  );
}
