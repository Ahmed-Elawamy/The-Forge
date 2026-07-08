"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { LessonItem } from "@/features/roadmap/components/LessonItem";
import { cn } from "@/lib/utils";
import type { LessonStatus, Module, WorkflowStepType } from "@/types/shared";

export function ModuleAccordion({
  module,
  defaultOpen = false,
  onLessonStatusChange,
  onWorkflowStepComplete,
  onCompleteReview,
  onPostponeReview,
}: {
  module: Module;
  defaultOpen?: boolean;
  onLessonStatusChange: (lessonId: string, status: LessonStatus) => void;
  onWorkflowStepComplete: (lessonId: string, stepId: WorkflowStepType) => void;
  onCompleteReview: (lessonId: string) => void;
  onPostponeReview: (lessonId: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const completedCount = module.lessons.filter((l) => l.status === "completed").length;

  return (
    <div className="rounded-lg border border-border bg-surface">
      <button
        onClick={() => setIsOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left"
        aria-expanded={isOpen}
      >
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-ink-primary">{module.title}</p>
          <p className="mt-0.5 truncate text-[12px] text-ink-secondary">{module.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="tabular-mono text-[11px] text-ink-tertiary">
            {completedCount}/{module.lessons.length}
          </span>
          <StatusBadge status={module.status} />
          <ChevronDown
            className={cn("h-4 w-4 text-ink-tertiary transition-transform", isOpen && "rotate-180")}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-2 border-t border-border p-3">
              {module.lessons.map((lesson) => (
                <LessonItem
                  key={lesson.id}
                  lesson={lesson}
                  onStatusChange={onLessonStatusChange}
                  onWorkflowStepComplete={onWorkflowStepComplete}
                  onCompleteReview={onCompleteReview}
                  onPostponeReview={onPostponeReview}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
