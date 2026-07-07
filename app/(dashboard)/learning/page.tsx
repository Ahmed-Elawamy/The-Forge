import { BookOpen } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function LearningPage() {
  return (
    <AppShell title="Learning" subtitle="Lesson objectives, exercises, and mini challenges." showRightPanel={false}>
      <ComingSoon icon={BookOpen} title="Learning" description="Deep-dive lesson pages with objectives, prerequisites, exercises, mini challenges, and interview questions are next on the build list." />
    </AppShell>
  );
}
