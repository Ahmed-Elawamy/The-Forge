"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface WeeklyActivityChartProps {
  data: { day: string; hours: number }[];
}

export function WeeklyActivityChart({ data }: WeeklyActivityChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>النشاط الأسبوعي</CardTitle>
        <CardDescription>ساعات المذاكرة يوميا هذا الأسبوع</CardDescription>
      </CardHeader>
      <CardContent className="h-48 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barCategoryGap={12}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#5C5F69", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
              contentStyle={{
                background: "#1A1C21",
                border: "1px solid #24262C",
                borderRadius: 8,
                fontSize: 12,
                color: "#EDEEF0",
              }}
              labelStyle={{ color: "#9497A1" }}
              formatter={(value: number) => [`${value}h`, "ذاكرت"]}
            />
            <Bar dataKey="hours" radius={[4, 4, 4, 4]} fill="#6E56CF" maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
