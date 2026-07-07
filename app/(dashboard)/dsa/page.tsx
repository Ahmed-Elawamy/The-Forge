import { Binary } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function DsaPage() {
  return (
    <AppShell title="DSA" subtitle="Data structures progress and interview readiness." showRightPanel={false}>
      <ComingSoon icon={Binary} title="DSA" description="Per-topic tracking for Arrays, Strings, Trees, Graphs, DP and more, each with completion and interview readiness, is coming next." />
    </AppShell>
  );
}
