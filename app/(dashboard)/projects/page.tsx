import { FolderKanban } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function ProjectsPage() {
  return (
    <AppShell title="Projects" subtitle="Portfolio projects with architecture and progress." showRightPanel={false}>
      <ComingSoon icon={FolderKanban} title="Projects" description="Project tracking with requirements, architecture notes, GitHub and live demo links, and code review notes is coming next." />
    </AppShell>
  );
}
