"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface OverallProgressProps {
  progress: number;
  frontendProgress: number;
  dataStructuresProgress: number;
  problemSolvingProgress: number;
  softwareEngineeringProgress: number;
  computerSystemsProgress: number;
  databasesProgress: number;
}

export function OverallProgress({ 
  progress, 
  frontendProgress, 
  dataStructuresProgress, 
  problemSolvingProgress,
  softwareEngineeringProgress,
  computerSystemsProgress,
  databasesProgress,
}: OverallProgressProps) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <Card>
      <CardHeader dir="auto">
        <CardTitle>المسار إلى Product Engineer</CardTitle>
        <CardDescription>إجمالي تقدم الخطة</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center py-4">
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

        <div className="w-full flex flex-col gap-2.5 px-2 pb-1 pt-2">
          <TrackProgressBar label="Frontend Engineering" progress={frontendProgress} color="bg-brand" />
          <TrackProgressBar label="Computer Science" progress={dataStructuresProgress} color="bg-success" />
          <TrackProgressBar label="Problem Solving" progress={problemSolvingProgress} color="bg-warning" />
          <TrackProgressBar label="Software Engineering" progress={softwareEngineeringProgress} color="bg-sky-500" />
          <TrackProgressBar label="Computer Systems" progress={computerSystemsProgress} color="bg-cyan-500" />
          <TrackProgressBar label="Databases" progress={databasesProgress} color="bg-emerald-500" />
        </div>
      </CardContent>
    </Card>
  );
}

function TrackProgressBar({ label, progress, color }: { label: string; progress: number; color: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-ink-secondary">{label}</span>
        <span className="tabular-mono font-medium text-ink-primary">{progress}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-raised">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
