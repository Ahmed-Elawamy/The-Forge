"use client";

import { Sparkles, ArrowLeft, PlayCircle, BookOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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
    <Card className="relative overflow-hidden border-border-subtle bg-surface-raised">
      {/* Background Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/10 blur-3xl"
      />
      
      <div className="relative p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-4 flex-1">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand border border-brand/20">
              <Sparkles className="h-3 w-3" />
              Continue Learning
            </span>
          </div>
          
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-bold tracking-tight text-ink-primary">
              {lesson}
            </h2>
            <div className="flex items-center gap-2 text-sm text-ink-secondary">
              <BookOpen className="h-4 w-4 text-ink-tertiary" />
              <span>{stage}</span>
              <span className="text-ink-tertiary px-1">&bull;</span>
              <span>{module}</span>
            </div>
          </div>

          {/* {(mentorInsights?.whyToday || mentorInsights?.why) && (
            <div className="mt-2 flex items-start gap-2 max-w-2xl rounded-lg bg-surface/50 p-3 border border-border-subtle/50" dir="auto">
              <div className="h-1.5 w-1.5 mt-2 rounded-full bg-brand shrink-0" />
              <p className="text-sm leading-relaxed text-ink-secondary">
                <span className="font-medium text-ink-primary">Mentor Insight: </span>
                {mentorInsights.whyToday || mentorInsights.why}
              </p>
            </div>
          )} */}
        </div>

        <div className="shrink-0 pt-4 md:pt-0">
          <Button size="lg" className="w-full md:w-auto h-12 px-8 font-semibold shadow-lg shadow-brand/20" dir="ltr">
            <span className="ml-2">Start Learning</span>
            <PlayCircle className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
