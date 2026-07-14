"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, ChevronLeft, ChevronRight, ExternalLink,
  LayoutList, Link2, RotateCcw, Layers
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { InlineTimer } from "@/features/learning/components/InlineTimer";
import { WorkflowChecklist } from "@/features/learning/components/WorkflowChecklist";
import { LessonNotePanel } from "@/features/learning/components/LessonNotePanel";
import { LessonSelector } from "@/features/learning/components/LessonSelector";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { storage } from "@/lib/services/storage";
import { useStorageRevision } from "@/lib/hooks/useStorageRevision";
import { usePomodoroEngine } from "@/lib/hooks/usePomodoroEngine";
import {
  recalculateRoadmap,
  findCurrentLesson,
  completeWorkflowStep,
  completeLessonReview,
  postponeLessonReview,
} from "@/features/roadmap/utils/progress";
import { cn } from "@/lib/utils";
import type { Stage, Module, Lesson, WorkflowStepType, StudySession } from "@/types/shared";

// ─── Types ──────────────────────────────────────────────────────────────────

interface LessonContext {
  stage: Stage;
  module: Module;
  lesson: Lesson;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Flat ordered list of all lessons following roadmap hierarchy */
function getFlatLessons(roadmap: Stage[]): LessonContext[] {
  return roadmap.flatMap((stage) =>
    stage.modules.flatMap((mod) =>
      mod.lessons.map((lesson) => ({ stage, module: mod, lesson }))
    )
  );
}

/** Navigable lessons = not locked */
function getNavigableLessons(roadmap: Stage[]): LessonContext[] {
  return getFlatLessons(roadmap).filter(({ lesson }) => lesson.status !== "locked");
}

/** Find a specific lesson in the roadmap tree */
function findLessonInRoadmap(roadmap: Stage[], lessonId: string): LessonContext | null {
  for (const stage of roadmap) {
    for (const mod of stage.modules) {
      for (const lesson of mod.lessons) {
        if (lesson.id === lessonId) return { stage, module: mod, lesson };
      }
    }
  }
  return null;
}

function getActiveWorkflowStep(lesson: Lesson) {
  return lesson.workflow.find((step) => step.status === "not-started")
    ?? lesson.workflow.find((step) => step.status !== "completed" && step.status !== "locked")
    ?? null;
}

function getWorkflowStepMinutes(stepId: WorkflowStepType): number {
  switch (stepId) {
    case "study":
      return 60;
    case "exercises":
      return 30;
    case "problem-solving":
      return 30;
    case "mini-project":
      return 60;
    case "review":
      return 30;
    case "mock-interview":
      return 60;
    default:
      return 60;
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function LearningPage() {
  const [roadmap, setRoadmap] = useState<Stage[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [selected, setSelected] = useState<LessonContext | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"workspace" | "browse">("workspace");
  const noteKey = useRef(0); // bump to remount LessonNotePanel on lesson change
  const storageRevision = useStorageRevision(["study-sessions", "roadmap", "last-lesson-id"]);
  const engine = usePomodoroEngine();

  // ── Load data ──────────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      storage.getRoadmap(recalculateRoadmap(defaultRoadmap, [])),
      storage.getStudySessions(),
      storage.getLastLessonId(),
    ]).then(([storedRoadmap, storedSessions, lastLessonId]) => {
      if (cancelled) return;
      const freshRoadmap = recalculateRoadmap(storedRoadmap, storedSessions);
      setSessions(storedSessions);
      setRoadmap(freshRoadmap);

      // Restore the active lesson first, then the last opened lesson, then fall back to the roadmap default.
      let ctx: LessonContext | null = null;
      if (engine.currentLessonId) {
        ctx = findLessonInRoadmap(freshRoadmap, engine.currentLessonId);
      }
      if (!ctx && lastLessonId) {
        ctx = findLessonInRoadmap(freshRoadmap, lastLessonId);
      }
      if (!ctx) {
        const found = findCurrentLesson(freshRoadmap);
        ctx = found ? { stage: found.stage, module: found.module, lesson: found.lesson } : null;
      }
      setSelected((current) => current ?? ctx);
    });
    return () => { cancelled = true; };
  }, [storageRevision]);

  // ── Keep selected lesson in sync with roadmap state ───────────────────────
  useEffect(() => {
    if (selected && roadmap.length > 0) {
      const updated = findLessonInRoadmap(roadmap, selected.lesson.id);
      if (updated) setSelected(updated);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roadmap]);

  useEffect(() => {
    if (!engine.hydrated) return;
    if (!selected) return;
    if (engine.currentLessonId && engine.currentLessonId !== selected.lesson.id) return;

    void engine.attachLesson({
      currentLessonId: selected.lesson.id,
      currentLessonTitle: selected.lesson.title,
      currentStageId: selected.stage.id,
      currentStageTitle: selected.stage.title,
      currentModuleId: selected.module.id,
      currentModuleTitle: selected.module.title,
      currentWorkflowStep: getActiveWorkflowStep(selected.lesson)?.id ?? null,
    });
  }, [engine.hydrated, engine.currentLessonId, selected?.lesson.id, selected?.module.id, selected?.stage.id, selected?.lesson.title, selected?.module.title, selected?.stage.title]);

  // ── Select a lesson ────────────────────────────────────────────────────────
  const selectLesson = useCallback((ctx: LessonContext) => {
    setSelected(ctx);
    storage.saveLastLessonId(ctx.lesson.id);
    noteKey.current += 1;
    setActiveTab("workspace");
  }, []);

  // ── Navigation ─────────────────────────────────────────────────────────────
  const navigable = useMemo(() => getNavigableLessons(roadmap), [roadmap]);
  const selectedIdx = selected
    ? navigable.findIndex((n) => n.lesson.id === selected.lesson.id)
    : -1;
  const prevLesson = selectedIdx > 0 ? navigable[selectedIdx - 1] : null;
  const nextLesson = selectedIdx >= 0 && selectedIdx < navigable.length - 1 ? navigable[selectedIdx + 1] : null;

  // ── Workflow step completion ───────────────────────────────────────────────
  const handleWorkflowStepComplete = (lessonId: string, stepId: WorkflowStepType) => {
    setIsLoading(true);
    setRoadmap((current) => {
      const next = completeWorkflowStep(current, lessonId, stepId, sessions);
      storage.saveRoadmap(next);
      setIsLoading(false);
      return next;
    });
  };

  // ── Review actions ─────────────────────────────────────────────────────────
  const handleCompleteReview = (lessonId: string) => {
    setRoadmap((current) => {
      const next = completeLessonReview(current, lessonId, sessions);
      storage.saveRoadmap(next);
      return next;
    });
  };

  const handlePostponeReview = (lessonId: string) => {
    setRoadmap((current) => {
      const next = postponeLessonReview(current, lessonId, sessions);
      storage.saveRoadmap(next);
      return next;
    });
  };

  // ── Session saved callback ─────────────────────────────────────────────────
  // ── Subtitle ──────────────────────────────────────────────────────────────
  const subtitle = selected
    ? `${selected.stage.title.split("—")[0]?.trim()} › ${selected.module.title} › ${selected.lesson.title}`
    : "مساحة الدراسة اليومية";

  if (roadmap.length === 0) {
    return (
      <AppShell title="Learning" subtitle="جاري التحميل..." showRightPanel={false}>
        <div className="flex h-64 items-center justify-center text-ink-tertiary text-sm">
          جاري تحميل خطة التعلم...
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Learning" subtitle={subtitle} showRightPanel={false}>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "workspace" | "browse")}>
        {/* Tab bar + navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <TabsList>
            <TabsTrigger value="workspace">
              <LayoutList className="mr-1.5 h-3.5 w-3.5" />
              مساحة الدرس
            </TabsTrigger>
            <TabsTrigger value="browse">
              <Layers className="mr-1.5 h-3.5 w-3.5" />
              تصفح الخطة
            </TabsTrigger>
          </TabsList>

          {/* Prev / Next navigation */}
          {selected && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!prevLesson}
                onClick={() => prevLesson && selectLesson(prevLesson)}
                className="gap-1.5"
              >
                <ChevronRight className="h-4 w-4" />
                الدرس السابق
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!nextLesson}
                onClick={() => nextLesson && selectLesson(nextLesson)}
                className="gap-1.5"
              >
                الدرس التالي
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {/* ── Workspace Tab ─────────────────────────────────────────────────── */}
        <TabsContent value="workspace">
          {!selected ? (
            <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border-subtle py-20 text-center">
              <BookOpen className="h-10 w-10 text-ink-tertiary" />
              <div>
                <p className="text-sm font-medium text-ink-primary">لا يوجد درس محدد</p>
                <p className="mt-1 text-xs text-ink-tertiary">اضغط على &quot;تصفح الخطة&quot; لاختيار درس للبدء.</p>
              </div>
              <Button size="sm" onClick={() => setActiveTab("browse")}>
                تصفح الخطة
              </Button>
            </div>
          ) : (
          <LessonWorkspace
              key={selected.lesson.id}
              context={selected}
              sessions={sessions}
              noteKey={noteKey.current}
              isLoading={isLoading}
              onWorkflowStepComplete={handleWorkflowStepComplete}
              onCompleteReview={handleCompleteReview}
              onPostponeReview={handlePostponeReview}
              onBrowse={() => setActiveTab("browse")}
            />
          )}
        </TabsContent>

        {/* ── Browse Tab ────────────────────────────────────────────────────── */}
        <TabsContent value="browse">
          <div className="flex flex-col gap-4">
            <p className="text-xs text-ink-tertiary">
              اختر درساً لفتحه في مساحة الدرس. الدروس المقفلة تتطلب إكمال المتطلبات السابقة.
            </p>
            <LessonSelector
              roadmap={roadmap}
              selectedLessonId={selected?.lesson.id ?? null}
              onSelect={selectLesson}
            />
          </div>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

// ─── Lesson Workspace ─────────────────────────────────────────────────────────

interface WorkspaceProps {
  context: LessonContext;
  sessions: StudySession[];
  noteKey: number;
  isLoading: boolean;
  onWorkflowStepComplete: (lessonId: string, stepId: WorkflowStepType) => void;
  onCompleteReview: (lessonId: string) => void;
  onPostponeReview: (lessonId: string) => void;
  onBrowse: () => void;
}

function LessonWorkspace({
  context,
  sessions,
  noteKey,
  isLoading,
  onWorkflowStepComplete,
  onCompleteReview,
  onPostponeReview,
  onBrowse,
}: WorkspaceProps) {
  const { stage, module, lesson } = context;
  const activeStep = getActiveWorkflowStep(lesson);
  const remainingSteps = lesson.workflow.filter((step) => step.status !== "completed").length;
  const plannedMinutes = activeStep ? getWorkflowStepMinutes(activeStep.id) : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* ── Main column ───────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-5 lg:col-span-2">
        {/* Lesson header */}
        <Card>
          <CardHeader>
            {/* Breadcrumb */}
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-ink-tertiary">
              <span>{stage.title.split("—")[0]?.trim()}</span>
              <span>›</span>
              <span>{module.title}</span>
            </div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="text-base font-semibold text-ink-primary">{lesson.title}</h2>
              <StatusBadge status={lesson.status} />
            </div>

            {/* Progress bar */}
            <div className="mt-2">
              <div className="mb-1 flex items-center justify-between text-[11px] text-ink-secondary">
                <span>التقدم</span>
                <span className="tabular-mono font-medium text-brand">{lesson.completionPercentage}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised">
                <div
                  className="h-full rounded-full bg-brand transition-all duration-500"
                  style={{ width: `${lesson.completionPercentage}%` }}
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-[12px] sm:grid-cols-4">
              <div className="rounded-lg border border-border-subtle bg-surface-raised/60 p-3">
                <p className="text-[10px] uppercase tracking-wider text-ink-tertiary">Lesson Total</p>
                <p className="mt-1 text-sm font-semibold text-ink-primary">{lesson.estimatedHours}h</p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-raised/60 p-3">
                <p className="text-[10px] uppercase tracking-wider text-ink-tertiary">Today's Planned Time</p>
                <p className="mt-1 text-sm font-semibold text-ink-primary">{plannedMinutes} min</p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-raised/60 p-3">
                <p className="text-[10px] uppercase tracking-wider text-ink-tertiary">Current Step</p>
                <p className="mt-1 text-sm font-semibold text-ink-primary">{activeStep?.label ?? "Completed"}</p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-raised/60 p-3">
                <p className="text-[10px] uppercase tracking-wider text-ink-tertiary">Remaining Steps</p>
                <p className="mt-1 text-sm font-semibold text-ink-primary">{remainingSteps}</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Needs Review Alert */}
        {lesson.status === "needs-review" && (
          <div className="flex flex-col gap-2.5 rounded-lg border border-warning/30 bg-warning/5 p-4">
            <div className="flex items-center gap-2 text-warning">
              <RotateCcw className="h-4 w-4 animate-spin-slow" />
              <span className="text-sm font-semibold">مراجعة مستحقة — التكرار #{lesson.reviewIteration}</span>
              {lesson.reviewDate && (
                <span className="text-[11px] text-ink-tertiary font-normal">({lesson.reviewDate})</span>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                className="bg-warning hover:bg-warning/80 text-canvas h-8"
                onClick={() => onCompleteReview(lesson.id)}
              >
                إكمال المراجعة
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-warning/30 hover:bg-warning/10 text-warning h-8"
                onClick={() => onPostponeReview(lesson.id)}
              >
                تأجيل يوم
              </Button>
            </div>
          </div>
        )}

        {/* Workflow steps */}
        <Card>
          <CardHeader>
            <CardTitle>خطوات التعلم</CardTitle>
            <CardDescription>أكمل الخطوات بالترتيب — كل خطوة تفتح التالية تلقائياً.</CardDescription>
          </CardHeader>
          <CardContent>
            <WorkflowChecklist
              steps={lesson.workflow ?? []}
              onComplete={(stepId) => onWorkflowStepComplete(lesson.id, stepId)}
              isLoading={isLoading}
            />
          </CardContent>
        </Card>

        {/* Resources section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>المصادر والروابط</CardTitle>
                <CardDescription>مواد دراسية موصى بها لهذا الدرس.</CardDescription>
              </div>
              <Link2 className="h-4 w-4 text-ink-tertiary" />
            </div>
          </CardHeader>
          <CardContent>
            {(!lesson.resources || lesson.resources.length === 0) ? (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border-subtle py-8 text-center">
                <ExternalLink className="h-5 w-5 text-ink-tertiary" />
                <p className="text-xs text-ink-tertiary">لا توجد مصادر مضافة لهذا الدرس بعد.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {lesson.resources.map((resource) => (
                  <a
                    key={resource.id}
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2 rounded-md border border-border-subtle px-3 py-2 text-sm text-ink-secondary transition-colors hover:border-brand/30 hover:text-brand"
                  >
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                    <span className="flex-1 truncate">{resource.label}</span>
                    <Badge variant="default" className="shrink-0 text-[10px]">{resource.type}</Badge>
                  </a>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lesson Notes */}
        <LessonNotePanel key={`${lesson.id}-${noteKey}`} stage={stage} module={module} lesson={lesson} />
      </div>

      {/* ── Sidebar ───────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-5">
        {/* Study Timer */}
        <InlineTimer
          stage={stage}
          module={module}
          lesson={lesson}
        />

        {/* Lesson stats card */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-[13px]">إحصائيات الدرس</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-1">
            <StatRow label="الحالة" value={<StatusBadge status={lesson.status} />} />
            <StatRow
              label="اكتمال الدرس"
              value={
                <span className={cn(
                  "tabular-mono text-sm font-semibold",
                  lesson.completionPercentage === 100 ? "text-success" : "text-brand"
                )}>
                  {lesson.completionPercentage}%
                </span>
              }
            />
            <StatRow
              label="الخطوات المكتملة"
              value={
                <span className="tabular-mono text-sm font-semibold text-ink-primary">
                  {lesson.workflow?.filter((w) => w.status === "completed").length ?? 0}
                  <span className="text-ink-tertiary"> / {lesson.workflow?.length ?? 6}</span>
                </span>
              }
            />
            <StatRow
              label="ساعات مقدرة"
              value={<span className="tabular-mono text-sm font-semibold text-ink-primary">{lesson.estimatedHours}h</span>}
            />
            <StatRow
              label="ساعات فعلية"
              value={
                <span className={cn(
                  "tabular-mono text-sm font-semibold",
                  lesson.actualHours > lesson.estimatedHours ? "text-warning" : "text-ink-primary"
                )}>
                  {lesson.actualHours}h
                </span>
              }
            />
            {lesson.completionDate && (
              <StatRow label="تاريخ الإكمال" value={<span className="text-xs text-success">{lesson.completionDate}</span>} />
            )}
            {lesson.reviewDate && (
              <StatRow label="المراجعة القادمة" value={<span className="text-xs text-warning">{lesson.reviewDate}</span>} />
            )}
          </CardContent>
        </Card>

        {/* Switch lesson quick-access */}
        <button
          onClick={onBrowse}
          className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-xs text-ink-tertiary transition-colors hover:border-brand/40 hover:text-brand"
        >
          <Layers className="h-4 w-4" />
          تصفح دروس أخرى
        </button>
      </div>
    </div>
  );
}

// ─── Stat row helper ─────────────────────────────────────────────────────────

function StatRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-ink-tertiary">{label}</span>
      <div className="flex items-center">{value}</div>
    </div>
  );
}
