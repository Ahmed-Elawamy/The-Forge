import { Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function AchievementsPage() {
  return (
    <AppShell title="Achievements" subtitle="Milestones that gamify the journey." showRightPanel={false}>
      <ComingSoon icon={Trophy} title="Achievements" description="Unlockable achievements for hours studied, streaks, and problems solved are coming next." />
    </AppShell>
  );
}
