"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, FolderCheck, Mic, TrendingUp, BookOpenCheck, Layers } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/features/dashboard/components/StatCard";
import { QuickResume } from "@/features/dashboard/components/QuickResume";
import { GoalTracker } from "@/features/dashboard/components/GoalTracker";
import { OverallProgress } from "@/features/dashboard/components/OverallProgress";
import { WeeklyActivityChart } from "@/features/dashboard/components/WeeklyActivityChart";
import { AnalyticsService } from "@/lib/services/analytics";
import { buildDashboardSnapshot } from "@/features/dashboard/services/dashboardStats";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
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
  }, []);

  return (
    <AppShell
      title="لوحة التحكم"
      subtitle="ماذا تذاكر اليوم، وإلى أين وصلت."
      currentStreak={data.currentStreak}
    >
      <div className="flex flex-col gap-6">
        <QuickResume
          stage={data.currentStage}
          module={data.currentModule}
          lesson={data.currentLesson}
        />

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
          <OverallProgress progress={data.overallProgress} />
        </div>

        <GoalTracker
          goals={[data.goals.daily, data.goals.weekly, data.goals.monthly]}
        />
      </div>
    </AppShell>
  );
}
