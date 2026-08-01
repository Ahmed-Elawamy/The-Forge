import { AppShell } from "@/components/layout/AppShell";
import { TodayMission } from "@/features/today/components/TodayMission";

export default function TodayPage() {
  return (
    <AppShell
      title="Today"
      subtitle="Your daily lesson assignments for today."
      showRightPanel={false}
    >
      <TodayMission />
    </AppShell>
  );
}
