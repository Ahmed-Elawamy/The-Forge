"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, FolderCheck, Mic, TrendingUp, BookOpenCheck, Layers, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/features/dashboard/components/StatCard";
import { QuickResume } from "@/features/dashboard/components/QuickResume";
import { GoalTracker } from "@/features/dashboard/components/GoalTracker";
import { OverallProgress } from "@/features/dashboard/components/OverallProgress";
import { WeeklyActivityChart } from "@/features/dashboard/components/WeeklyActivityChart";
import { AnalyticsService } from "@/lib/services/analytics";
import { buildDashboardSnapshot } from "@/features/dashboard/services/dashboardStats";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { storage } from "@/lib/services/storage";
import { useStorageRevision } from "@/lib/hooks/useStorageRevision";
import { completeLessonReview, postponeLessonReview } from "@/features/roadmap/utils/progress";
import type { DashboardSnapshot } from "@/features/dashboard/types";

const emptyDashboard: DashboardSnapshot = buildDashboardSnapshot({
  sessions: [],
  roadmap: defaultRoadmap,
  goal: { id: "daily", targetStudyHours: 3, targetLessons: 1, targetProblems: 2 },
  projects: [],
  problems: [],
  interviews: [],
  now: new Date(),
});

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSnapshot>(emptyDashboard);
  const dataRevision = useStorageRevision(["study-sessions", "roadmap", "goals", "projects", "problems", "mock-interviews"]);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      const snapshot = await AnalyticsService.getDashboardSnapshot();
      if (!cancelled) {
        setData(snapshot);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [dataRevision]);

  const handleCompleteReview = async (lessonId: string) => {
    const [roadmap, sessions] = await Promise.all([
      storage.getRoadmap(defaultRoadmap),
      storage.getStudySessions()
    ]);
    const next = completeLessonReview(roadmap, lessonId, sessions);
    await storage.saveRoadmap(next);
    const snapshot = await AnalyticsService.getDashboardSnapshot();
    setData(snapshot);
  };

  const handlePostponeReview = async (lessonId: string) => {
    const [roadmap, sessions] = await Promise.all([
      storage.getRoadmap(defaultRoadmap),
      storage.getStudySessions()
    ]);
    const next = postponeLessonReview(roadmap, lessonId, sessions);
    await storage.saveRoadmap(next);
    const snapshot = await AnalyticsService.getDashboardSnapshot();
    setData(snapshot);
  };

  return (
    <AppShell
      title="لوحة التحكم"
      subtitle="ما الخطوة التالية؟"
      currentStreak={data.currentStreak}
    >
      <div className="flex flex-col gap-6">
        <QuickResume
          stage={data.currentStage}
          module={data.currentModule}
          lesson={data.currentLesson}
          mentorInsights={data.mentorInsights}
        />

        {data.reviewsPending && data.reviewsPending.length > 0 && (
          <div className="rounded-lg border border-warning/20 bg-warning/5 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-warning font-semibold text-[13px]">
              <RotateCcw className="h-4 w-4 animate-spin-slow" />
              <span>مراجعات مستحقة اليوم (Spaced Repetition)</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.reviewsPending.map((review) => (
                <div key={review.id} className="rounded-lg border border-border-subtle bg-surface-raised/50 p-3 flex flex-col justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-ink-primary truncate">{review.title}</p>
                    <p className="text-[10px] text-ink-tertiary truncate mt-0.5">{review.stageTitle}</p>
                    <p className="text-[10px] text-warning font-medium mt-1">التكرار #{review.reviewIteration}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="bg-warning hover:bg-warning/80 text-canvas font-medium text-[10px] h-7 px-3 flex-1"
                      onClick={() => handleCompleteReview(review.id)}
                    >
                      تمت المراجعة
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-warning/30 hover:bg-warning/10 text-warning font-medium text-[10px] h-7 px-3"
                      onClick={() => handlePostponeReview(review.id)}
                    >
                      تأجيل
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard
            label="ساعات اليوم"
            value={`${data.studyHoursToday}h`}
            delta={`${data.studyHoursThisWeek}h أسبوعيا`}
            deltaTrend="up"
            icon={Clock}
            accent="brand"
          />
          <StatCard
            label="Study streak"
            value={`${data.currentStreak}d`}
            delta={`الأفضل ${data.longestStreak}d`}
            deltaTrend="flat"
            icon={TrendingUp}
            accent="warning"
          />
          <StatCard
            label="Lessons مكتملة"
            value={String(data.lessonsCompleted)}
            delta={`${data.modulesCompleted} Modules`}
            deltaTrend="flat"
            icon={BookOpenCheck}
            accent="success"
          />
          <StatCard
            label="Problems محلولة"
            value={String(data.problemsSolved)}
            delta={`${data.averageDailyStudyTime}h متوسط يومي`}
            deltaTrend="flat"
            icon={CheckCircle2}
            accent="success"
          />
          <StatCard
            label="Projects منتهية"
            value={String(data.projectsFinished)}
            icon={FolderCheck}
            accent="brand"
          />
          <StatCard
            label="Mock interviews"
            value={String(data.mockInterviews)}
            delta={`${data.studyHoursThisMonth}h هذا الشهر`}
            deltaTrend="flat"
            icon={Mic}
            accent="success"
          />
          <StatCard
            label="إجمالي الساعات"
            value={`${data.hoursStudied}h`}
            delta={`${data.averageWeeklyStudyTime}h متوسط أسبوعي`}
            deltaTrend="flat"
            icon={Layers}
            accent="brand"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <WeeklyActivityChart data={data.weeklyActivity} />
          </div>
          <OverallProgress 
            progress={data.overallProgress} 
            frontendProgress={data.frontendProgress}
            dataStructuresProgress={data.dataStructuresProgress}
            problemSolvingProgress={data.problemSolvingProgress}
            softwareEngineeringProgress={data.softwareEngineeringProgress}
            computerSystemsProgress={data.computerSystemsProgress}
            databasesProgress={data.databasesProgress}
          />
        </div>

        <GoalTracker
          goals={[data.goals.daily, data.goals.weekly, data.goals.monthly]}
        />
      </div>
    </AppShell>
  );
}
