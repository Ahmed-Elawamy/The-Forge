"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  EyeOff,
  GripVertical,
  Pause,
  Play,
  RotateCw,
  Square,
  TimerReset,
  Minimize2,
  Maximize2,
  PanelTop,
  PanelBottom,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { usePomodoroEngine } from "@/lib/hooks/usePomodoroEngine";
import { storage } from "@/lib/services/storage";
import type { PomodoroWidgetPreferences, PomodoroWidgetPosition, PomodoroWidgetSize } from "@/types/shared";

const DEFAULT_PREFS: PomodoroWidgetPreferences = {
  position: "bottom-right",
  size: "md",
  isHidden: false,
  isCompact: false,
};

const POSITION_ORDER: PomodoroWidgetPosition[] = ["bottom-right", "bottom-left", "top-right", "top-left"];
const SIZE_ORDER: PomodoroWidgetSize[] = ["sm", "md", "lg"];

function formatSeconds(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  }

  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

function getPositionClass(position: PomodoroWidgetPosition) {
  switch (position) {
    case "bottom-left":
      return "bottom-20 left-4 lg:bottom-6 lg:left-6";
    case "top-right":
      return "top-20 right-4 lg:top-6 lg:right-6";
    case "top-left":
      return "top-20 left-4 lg:top-6 lg:left-6";
    default:
      return "bottom-20 right-4 lg:bottom-6 lg:right-6";
  }
}

function getWidthClass(size: PomodoroWidgetSize, compact: boolean) {
  if (compact) {
    switch (size) {
      case "sm":
        return "w-[220px]";
      case "lg":
        return "w-[290px]";
      default:
        return "w-[250px]";
    }
  }

  switch (size) {
    case "sm":
      return "w-[280px]";
    case "lg":
      return "w-[380px]";
    default:
      return "w-[320px]";
  }
}

export function FloatingPomodoroWidget() {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [prefs, setPrefs] = useState<PomodoroWidgetPreferences>(DEFAULT_PREFS);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const engine = usePomodoroEngine();

  useEffect(() => {
    let cancelled = false;
    storage.getPomodoroWidgetPreferences(DEFAULT_PREFS).then((stored) => {
      if (!cancelled) {
        setPrefs(stored);
        setPrefsLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistPrefs = async (next: PomodoroWidgetPreferences) => {
    setPrefs(next);
    await storage.savePomodoroWidgetPreferences(next);
  };

  const cyclePosition = async () => {
    const currentIndex = POSITION_ORDER.indexOf(prefs.position);
    const next = POSITION_ORDER[(currentIndex + 1) % POSITION_ORDER.length]!;
    await persistPrefs({ ...prefs, position: next });
  };

  const cycleSize = async () => {
    const currentIndex = SIZE_ORDER.indexOf(prefs.size);
    const next = SIZE_ORDER[(currentIndex + 1) % SIZE_ORDER.length]!;
    await persistPrefs({ ...prefs, size: next });
  };

  const toggleHidden = async () => {
    await persistPrefs({ ...prefs, isHidden: !prefs.isHidden });
  };

  const toggleCompact = async () => {
    await persistPrefs({ ...prefs, isCompact: !prefs.isCompact });
  };

  const remaining = formatSeconds(engine.remainingSeconds);
  const elapsedSeconds = Math.max(0, engine.sessionLengthSeconds - engine.remainingSeconds);
  const elapsed = formatSeconds(elapsedSeconds);
  const progress = engine.sessionLengthSeconds > 0 ? Math.min(100, Math.round((elapsedSeconds / engine.sessionLengthSeconds) * 100)) : 0;
  const eta = useMemo(() => {
    if (!engine.isRunning || engine.remainingSeconds <= 0) return null;
    return new Date(Date.now() + engine.remainingSeconds * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [engine.isRunning, engine.remainingSeconds]);

  const statusLabel = engine.isRunning ? "Running" : engine.isPaused ? "Paused" : "Stopped";
  const stepLabel = engine.currentWorkflowStep ? engine.currentWorkflowStep.replace("-", " ") : "Focus";
  const positionClass = getPositionClass(prefs.position);
  const widthClass = getWidthClass(prefs.size, prefs.isCompact || expanded);

  const handleStart = async () => {
    if (!engine.currentLessonId) return;
    await engine.start({
      currentLessonId: engine.currentLessonId,
      currentLessonTitle: engine.currentLessonTitle,
      currentStageId: engine.currentStageId,
      currentStageTitle: engine.currentStageTitle,
      currentModuleId: engine.currentModuleId,
      currentModuleTitle: engine.currentModuleTitle,
      currentWorkflowStep: engine.currentWorkflowStep,
    });
  };

  const handleStop = async () => {
    await engine.stop();
  };

  const handleLauncherClick = async () => {
    if (prefs.isHidden) {
      await toggleHidden();
      return;
    }
    router.push("/learning");
  };

  if (!engine.hydrated || !prefsLoaded) {
    return null;
  }

  if (prefs.isHidden) {
    return (
      <div className={cn("fixed z-50", positionClass)}>
        <button
          type="button"
          onClick={handleLauncherClick}
          className="flex items-center gap-2 rounded-full border border-border bg-canvas/95 px-3 py-2 text-[11px] font-medium text-ink-primary shadow-lg shadow-black/20 backdrop-blur transition-colors hover:border-brand/40 hover:text-brand"
        >
          <Play className="h-3.5 w-3.5" />
          Focus Timer
        </button>
      </div>
    );
  }

  return (
    <div className={cn("fixed z-50", positionClass)}>
      <Card
        className={cn(
          "overflow-hidden border-border/80 bg-canvas/96 shadow-2xl shadow-black/30 backdrop-blur",
          widthClass
        )}
      >
        <div className="border-b border-border/70 px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand">Focus Engine</p>
              <button
                type="button"
                onClick={() => router.push("/learning")}
                className="mt-1 block truncate text-left font-display text-[13px] font-semibold text-ink-primary transition-colors hover:text-brand"
              >
                {engine.currentLessonTitle ?? "No active lesson"}
              </button>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleCompact}
                className="rounded-md border border-border bg-surface px-2 py-1 text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
                aria-label={prefs.isCompact ? "Expand widget" : "Compact widget"}
              >
                {prefs.isCompact ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={toggleHidden}
                className="rounded-md border border-border bg-surface px-2 py-1 text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
                aria-label="Hide widget"
              >
                <EyeOff className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full bg-surface-hover">
              <div className="h-full rounded-full bg-gradient-to-r from-brand to-success transition-all" style={{ width: `${progress}%` }} />
            </div>
            <button
              type="button"
              onClick={cyclePosition}
              className="rounded-md border border-border bg-surface px-2 py-1 text-[10px] uppercase tracking-wider text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
              aria-label="Change widget position"
            >
              <GripVertical className="mr-1 inline h-3.5 w-3.5" />
              {prefs.position.replace("-", " ")}
            </button>
            <button
              type="button"
              onClick={cycleSize}
              className="rounded-md border border-border bg-surface px-2 py-1 text-[10px] uppercase tracking-wider text-ink-tertiary transition-colors hover:bg-surface-hover hover:text-ink-primary"
              aria-label="Change widget size"
            >
              <PanelTop className="mr-1 inline h-3.5 w-3.5" />
              {prefs.size}
            </button>
          </div>
        </div>

        <div className="px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] text-ink-tertiary">
                <span className={cn("inline-flex h-2 w-2 rounded-full", engine.isRunning ? "bg-success" : engine.isPaused ? "bg-warning" : "bg-border")} />
                {statusLabel}
              </div>
              <div className={cn("mt-1 tabular-mono font-semibold text-ink-primary", prefs.isCompact ? "text-xl" : "text-2xl")}>
                {remaining}
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-ink-tertiary">Step</p>
              <p className="max-w-[120px] truncate text-[12px] font-medium text-ink-primary">{stepLabel}</p>
            </div>
          </div>

          {!prefs.isCompact && (
            <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-ink-secondary">
              <div className="rounded-lg border border-border bg-surface p-2">
                <p className="text-ink-tertiary">Elapsed</p>
                <p className="mt-1 tabular-mono text-sm font-semibold text-ink-primary">{elapsed}</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-2">
                <p className="text-ink-tertiary">ETA</p>
                <p className="mt-1 text-sm font-semibold text-ink-primary">{eta ?? "—"}</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-2">
                <p className="text-ink-tertiary">Today</p>
                <p className="mt-1 text-sm font-semibold text-ink-primary">{engine.completedPomodorosToday}</p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-2">
                <p className="text-ink-tertiary">Total</p>
                <p className="mt-1 text-sm font-semibold text-ink-primary">{engine.completedPomodorosTotal}</p>
              </div>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2">
            <Button
              size="sm"
              className="h-8 flex-1 gap-2"
              variant={engine.isRunning ? "secondary" : "default"}
              onClick={engine.isRunning ? engine.pause : engine.isPaused ? engine.resume : handleStart}
            >
              {engine.isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {engine.isRunning ? "Pause" : engine.isPaused ? "Resume" : "Start"}
            </Button>
            <Button size="sm" variant="outline" className="h-8 gap-2" onClick={handleStop}>
              <Square className="h-3.5 w-3.5" />
              Stop
            </Button>
            <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => void engine.sync()} aria-label="Sync timer">
              <TimerReset className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
