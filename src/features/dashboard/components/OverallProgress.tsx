"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface OverallProgressProps {
  progress: number;
}

export function OverallProgress({ progress }: OverallProgressProps) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <Card>
      <CardHeader>
        <CardTitle>المسار إلى Product Engineer</CardTitle>
        <CardDescription>إجمالي تقدم الخطة</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center py-2">
        <div className="relative h-36 w-36">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#1B1D22"
              strokeWidth="10"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#6E56CF"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 700ms ease-out" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-mono text-3xl font-semibold text-ink-primary">
              {progress}%
            </span>
            <span className="text-[11px] text-ink-tertiary">مكتمل</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
