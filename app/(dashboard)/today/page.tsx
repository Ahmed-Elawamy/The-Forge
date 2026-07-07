import { AppShell } from "@/components/layout/AppShell";
import { TaskList } from "@/features/today/components/TaskList";
import { PomodoroTimer } from "@/features/today/components/PomodoroTimer";
import { StudyLog } from "@/features/today/components/StudyLog";

export default function TodayPage() {
  return (
    <AppShell
      title="خطة اليوم"
      subtitle="المهام اليومية و Study Timer."
      showRightPanel={false}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <TaskList />
          <StudyLog />
        </div>
        <div className="space-y-4">
          <PomodoroTimer />
        </div>
      </div>
    </AppShell>
  );
}
