"use client";

import { motion } from "framer-motion";
import { Play, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface QuickResumeProps {
  stage: string;
  module: string;
  lesson: string;
}

export function QuickResume({ stage, module, lesson }: QuickResumeProps) {
  return (
    <Card className="relative overflow-hidden p-6 sm:p-7">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-brand/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <Badge variant="brand" className="mb-3">
            <Layers className="h-3 w-3" />
            {stage}
          </Badge>
          <p className="text-xs text-ink-secondary">{module}</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-ink-primary sm:text-2xl">
            {lesson}
          </h2>
          <p className="mt-1.5 text-[13px] text-ink-tertiary">
            أكمل من آخر Lesson توقفت عندها.
          </p>
        </div>

        <motion.div whileTap={{ scale: 0.97 }} className="shrink-0">
          <Button size="lg" className="w-full sm:w-auto">
            <Play className="h-4 w-4" />
            أكمل المذاكرة
          </Button>
        </motion.div>
      </div>
    </Card>
  );
}
