import { AppShell } from "@/components/layout/AppShell";
import { TodayMission } from "@/features/today/components/TodayMission";

export default function TodayPage() {
  return (
    <AppShell
      title="Today"
      subtitle="A simple todo list for today's study batch."
      showRightPanel={false}
    >
      <TodayMission />
    </AppShell>
  );
}
