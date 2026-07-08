"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, LineChart, Line, CartesianGrid
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import type { WeeklyBucket } from "@/features/statistics/types";

// ─── Shared tooltip style ─────────────────────────────────────────────────────
const tooltipStyle = {
  background: "#1A1C21",
  border: "1px solid #24262C",
  borderRadius: 8,
  fontSize: 12,
  color: "#EDEEF0",
};
const labelStyle = { color: "#9497A1" };

interface WeeklyChartsProps {
  buckets: WeeklyBucket[];
  isLoading?: boolean;
}

function LoadingSkeleton() {
  return <div className="h-40 animate-pulse rounded-lg bg-surface-hover" />;
}

export function WeeklyCharts({ buckets, isLoading }: WeeklyChartsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}><CardContent className="pt-4"><LoadingSkeleton /></CardContent></Card>
        ))}
      </div>
    );
  }

  const hasData = buckets.some((b) => b.hours > 0 || b.sessions > 0);

  if (!hasData) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <p className="text-sm font-medium text-ink-primary">لا توجد بيانات أسبوعية بعد</p>
          <p className="text-xs text-ink-tertiary">ابدأ جلسة دراسة لتظهر هنا تلقائياً.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Hours per week */}
      <Card>
        <CardHeader>
          <CardTitle>ساعات الدراسة الأسبوعية</CardTitle>
          <CardDescription>آخر {buckets.length} أسابيع</CardDescription>
        </CardHeader>
        <CardContent className="h-44 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets} barCategoryGap={10}>
              <XAxis dataKey="weekLabel" axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} unit="h" width={28} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} formatter={(v: number) => [`${v}h`, "ساعات"]} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="hours" radius={[4, 4, 4, 4]} fill="#6E56CF" maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Sessions per week */}
      <Card>
        <CardHeader>
          <CardTitle>الجلسات الأسبوعية</CardTitle>
          <CardDescription>عدد جلسات الدراسة لكل أسبوع</CardDescription>
        </CardHeader>
        <CardContent className="h-44 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buckets} barCategoryGap={10}>
              <XAxis dataKey="weekLabel" axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} allowDecimals={false} width={24} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} formatter={(v: number) => [v, "جلسات"]} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="sessions" radius={[4, 4, 4, 4]} fill="#3DD68C" maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Lessons trend */}
      <Card>
        <CardHeader>
          <CardTitle>الدروس المكتملة</CardTitle>
          <CardDescription>Lessons أُنجزت كل أسبوع</CardDescription>
        </CardHeader>
        <CardContent className="h-44 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={buckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1B1D22" />
              <XAxis dataKey="weekLabel" axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} allowDecimals={false} width={24} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} formatter={(v: number) => [v, "دروس"]} />
              <Line type="monotone" dataKey="lessonsCompleted" stroke="#6E56CF" strokeWidth={2} dot={{ fill: "#6E56CF", r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Problems trend */}
      <Card>
        <CardHeader>
          <CardTitle>المسائل المحلولة</CardTitle>
          <CardDescription>Problems حُلّت كل أسبوع</CardDescription>
        </CardHeader>
        <CardContent className="h-44 pt-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={buckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1B1D22" />
              <XAxis dataKey="weekLabel" axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: "#5C5F69", fontSize: 10 }} allowDecimals={false} width={24} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} formatter={(v: number) => [v, "مسائل"]} />
              <Line type="monotone" dataKey="problemsSolved" stroke="#F5A623" strokeWidth={2} dot={{ fill: "#F5A623", r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
