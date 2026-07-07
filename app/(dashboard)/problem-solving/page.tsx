import { Puzzle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function ProblemSolvingPage() {
  return (
    <AppShell title="Problem Solving" subtitle="Daily problems and pattern tracking." showRightPanel={false}>
      <ComingSoon icon={Puzzle} title="Problem Solving" description="A daily problem feed with difficulty, revision flags, notes, and patterns learned is coming next." />
    </AppShell>
  );
}
