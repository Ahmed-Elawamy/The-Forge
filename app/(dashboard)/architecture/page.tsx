import { Building2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function ArchitecturePage() {
  return (
    <AppShell title="Architecture" subtitle="SOLID, patterns, and scalable front-end design." showRightPanel={false}>
      <ComingSoon icon={Building2} title="Architecture" description="Tracking for SOLID, DRY, KISS, YAGNI, composition, design patterns, and layered architecture concepts is coming next." />
    </AppShell>
  );
}
