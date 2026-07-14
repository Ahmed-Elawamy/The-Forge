"use client";

import { Lock, Play, Sparkles, Map } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuickResumeProps {
  stage: string;
  module: string;
  lesson: string;
  mentorInsights?: {
    whatToStudy: string;
    why: string;
    whatCanWait: string;
    blocking: string;
    nextLesson: string;
    todayAction: string;
    tomorrowAction: string;
    whyToday: string;
    estimatedCompletionDate: string;
  };
}

export function QuickResume({ stage, module, lesson, mentorInsights }: QuickResumeProps) {
  return (
    <Card className="relative overflow-hidden p-6 sm:p-7">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:justify-between">
        <div className="flex-1 min-w-0">
          <Badge variant="brand" className="mb-3">
            <Sparkles className="h-3 w-3" />
            Mentor Insights
          </Badge>
          
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-border bg-surface p-4" dir="auto">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <Play className="h-4 w-4 text-success" />
                Today
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {mentorInsights?.todayAction || mentorInsights?.whatToStudy || lesson}
              </p>
              <p className="mt-2 text-xs text-ink-tertiary">
                <span className="font-semibold text-brand">Why today? </span>
                {mentorInsights?.whyToday || mentorInsights?.why}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4" dir="auto">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <Map className="h-4 w-4 text-brand" />
                Later
              </h3>
              <p className="mt-2 text-sm text-ink-secondary">
                {mentorInsights?.tomorrowAction || mentorInsights?.whatCanWait}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4" dir="auto">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
                <Lock className="h-4 w-4 text-warning" />
                Locked
              </h3>
              <p className="mt-2 text-sm text-ink-secondary">
                {mentorInsights?.nextLesson}
              </p>
              {mentorInsights?.blocking && (
                <p className="mt-2 text-xs text-ink-tertiary">
                  {mentorInsights.blocking}
                </p>
              )}
            </div>
          </div>
        </div>

      </div>
    </Card>
  );
}
