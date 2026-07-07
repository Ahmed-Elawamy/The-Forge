import { Workflow } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function AlgorithmsPage() {
  return (
    <AppShell title="Algorithms" subtitle="Technique mastery across core algorithm families." showRightPanel={false}>
      <ComingSoon icon={Workflow} title="Algorithms" description="Progress tracking for Binary Search, Sliding Window, DFS/BFS, Greedy, Backtracking, and Divide & Conquer is coming next." />
    </AppShell>
  );
}
