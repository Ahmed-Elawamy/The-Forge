"use client";

import { useEffect, useState, useCallback } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { StudyHeatmap } from "@/features/statistics/components/StudyHeatmap";
import { WeeklyCharts } from "@/features/statistics/components/WeeklyCharts";
import { MonthlyStats } from "@/features/statistics/components/MonthlyStats";
import { LearningVelocityCard } from "@/features/statistics/components/LearningVelocityCard";
import { ConsistencyCard } from "@/features/statistics/components/ConsistencyCard";
import { AnalyticsService } from "@/lib/services/analytics";
import { useStorageRevision } from "@/lib/hooks/useStorageRevision";
import type { HeatmapDay, HeatmapRange, WeeklyBucket, MonthlyAnalytics, LearningVelocity, ConsistencyStats } from "@/features/statistics/types";

// ─── Default shapes ───────────────────────────────────────────────────────────

const DEFAULT_MONTHLY: MonthlyAnalytics = {
  totalHours: 0, avgDailyHours: 0, bestDay: null, worstDay: null,
  longestSession: 0, shortestSession: 0, totalSessions: 0,
};
const DEFAULT_VELOCITY: LearningVelocity = {
  hoursPerWeek: 0, lessonsPerWeek: 0, completionRate: 0, estimatedWeeksLeft: Infinity,
};
const DEFAULT_CONSISTENCY: ConsistencyStats = {
  currentStreak: 0, longestStreak: 0, totalStudyDays: 0,
  missedDaysLast30: 0, studyFrequency: 0,
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function StatisticsPage() {
  const [heatmapRange, setHeatmapRange] = useState<HeatmapRange>(90);
  const [heatmapDays, setHeatmapDays] = useState<HeatmapDay[]>([]);
  const [weeklyBuckets, setWeeklyBuckets] = useState<WeeklyBucket[]>([]);
  const [monthly, setMonthly] = useState<MonthlyAnalytics>(DEFAULT_MONTHLY);
  const [velocity, setVelocity] = useState<LearningVelocity>(DEFAULT_VELOCITY);
  const [consistency, setConsistency] = useState<ConsistencyStats>(DEFAULT_CONSISTENCY);

  const [loadingHeatmap, setLoadingHeatmap] = useState(true);
  const [loadingWeekly, setLoadingWeekly] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const dataRevision = useStorageRevision(["study-sessions", "roadmap", "problems"]);

  // Load heatmap when range changes
  useEffect(() => {
    let cancelled = false;
    setLoadingHeatmap(true);
    AnalyticsService.getHeatmapData(heatmapRange).then((days) => {
      if (!cancelled) { setHeatmapDays(days); setLoadingHeatmap(false); }
    });
    return () => { cancelled = true; };
  }, [heatmapRange, dataRevision]);

  // Load everything else once on mount
  useEffect(() => {
    let cancelled = false;

    setLoadingWeekly(true);
    AnalyticsService.getWeeklyBuckets(8).then((buckets) => {
      if (!cancelled) { setWeeklyBuckets(buckets); setLoadingWeekly(false); }
    });

    setLoadingDetails(true);
    Promise.all([
      AnalyticsService.getMonthlyAnalytics(),
      AnalyticsService.getLearningVelocity(),
      AnalyticsService.getConsistencyStats(),
    ]).then(([m, v, c]) => {
      if (!cancelled) { setMonthly(m); setVelocity(v); setConsistency(c); setLoadingDetails(false); }
    });

    return () => { cancelled = true; };
  }, [dataRevision]);

  const handleRangeChange = useCallback((r: HeatmapRange) => setHeatmapRange(r), []);

  return (
    <AppShell
      title="الإحصائيات"
      subtitle="كل مقياس محسوب من بيانات دراستك الحقيقية."
      showRightPanel={false}
    >
      <div className="flex flex-col gap-6">

        {/* ── Heatmap ── */}
        <StudyHeatmap
          days={heatmapDays}
          range={heatmapRange}
          onRangeChange={handleRangeChange}
          isLoading={loadingHeatmap}
        />

        {/* ── Consistency ── */}
        <ConsistencyCard data={consistency} isLoading={loadingDetails} />

        {/* ── Weekly charts ── */}
        <section>
          <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-ink-tertiary">
            التحليل الأسبوعي
          </h2>
          <WeeklyCharts buckets={weeklyBuckets} isLoading={loadingWeekly} />
        </section>

        {/* ── Monthly + Velocity side by side ── */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <MonthlyStats data={monthly} isLoading={loadingDetails} />
          <LearningVelocityCard data={velocity} isLoading={loadingDetails} />
        </div>

      </div>
    </AppShell>
  );
}
