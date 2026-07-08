"use client";

import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WorkflowStep, WorkflowStepType } from "@/types/shared";

const STEP_ICONS: Record<WorkflowStepType, string> = {
  "study": "📖",
  "exercises": "✏️",
  "problem-solving": "🧩",
  "mini-project": "🏗️",
  "review": "🔁",
  "mock-interview": "🎤",
};

interface WorkflowChecklistProps {
  steps: WorkflowStep[];
  onComplete: (stepId: WorkflowStepType) => void;
  isLoading?: boolean;
}

export function WorkflowChecklist({ steps, onComplete, isLoading }: WorkflowChecklistProps) {
  return (
    <div className="flex flex-col gap-1">
      {steps.map((step, idx) => {
        const isCompleted = step.status === "completed";
        const isActive = step.status === "not-started";
        const isLocked = step.status === "locked";

        return (
          <div
            key={step.id}
            className={cn(
              "group flex items-center gap-3 rounded-lg border px-4 py-3 transition-all duration-200",
              isCompleted && "border-success/20 bg-success/5",
              isActive && "border-brand/30 bg-brand/5 shadow-sm",
              isLocked && "border-border-subtle bg-surface/50 opacity-50"
            )}
          >
            {/* Step number / status icon */}
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all",
                isCompleted && "border-success/40 bg-success/15 text-success",
                isActive && "border-brand/40 bg-brand/15 text-brand",
                isLocked && "border-border bg-surface text-ink-tertiary"
              )}
            >
              {isCompleted ? (
                <Check className="h-4 w-4 stroke-[3px]" />
              ) : isLocked ? (
                <Lock className="h-3 w-3" />
              ) : (
                <span>{idx + 1}</span>
              )}
            </div>

            {/* Emoji + label */}
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="text-base leading-none">{STEP_ICONS[step.id]}</span>
              <span
                className={cn(
                  "text-sm font-medium",
                  isCompleted && "text-success",
                  isActive && "text-ink-primary",
                  isLocked && "text-ink-tertiary"
                )}
              >
                {step.label}
              </span>
              {isCompleted && (
                <span className="ml-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success">
                  مكتمل
                </span>
              )}
            </div>

            {/* Action */}
            {isActive && (
              <Button
                size="sm"
                className="h-7 shrink-0 px-3 text-xs"
                onClick={() => onComplete(step.id)}
                disabled={isLoading}
              >
                إكمال
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
