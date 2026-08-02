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
    <Card className="flex flex-col border-border-subtle bg-surface-raised h-full">
      <CardHeader dir="auto" className="pb-2">
        <CardTitle className="text-sm font-semibold tracking-wide text-ink-secondary uppercase">
          Learning Progress
        </CardTitle>
        <CardDescription className="mt-1">
          <span className="text-2xl font-bold text-ink-primary tabular-mono">{progress}%</span>
          <span className="text-sm text-ink-tertiary ml-2">Overall Completion</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col justify-center gap-5 py-4 flex-1">
        <TrackProgressBar label="Frontend Engineering" progress={frontendProgress} color="bg-brand text-brand" />
        <TrackProgressBar label="Computer Science" progress={dataStructuresProgress} color="bg-emerald-500 text-emerald-500" />
        <TrackProgressBar label="Problem Solving" progress={problemSolvingProgress} color="bg-warning text-warning" />
        <TrackProgressBar label="Software Engineering" progress={softwareEngineeringProgress} color="bg-sky-500 text-sky-500" />
        <TrackProgressBar label="Computer Systems" progress={computerSystemsProgress} color="bg-cyan-500 text-cyan-500" />
        <TrackProgressBar label="Databases" progress={databasesProgress} color="bg-purple-500 text-purple-500" />
      </CardContent>
    </Card>
  );
}

function TrackProgressBar({ label, progress, color }: { label: string; progress: number; color: string }) {
  const [bgColor, textColor] = color.split(' ');
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-ink-secondary">{label}</span>
        <span className={`tabular-mono font-bold ${textColor || bgColor}`}>{progress}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
        <div className={`h-full rounded-full ${bgColor}`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
