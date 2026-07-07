import { BarChart3 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function StatisticsPage() {
  return (
    <AppShell title="Statistics" subtitle="Every chart on your learning journey." showRightPanel={false}>
      <ComingSoon icon={BarChart3} title="Statistics" description="Weekly/monthly/yearly hours, a GitHub-style consistency heatmap, and learning velocity charts are coming next." />
    </AppShell>
  );
}
