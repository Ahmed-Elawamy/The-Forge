import { NotebookText } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function NotesPage() {
  return (
    <AppShell title="Notes" subtitle="Searchable, tagged, markdown notes." showRightPanel={false}>
      <ComingSoon icon={NotebookText} title="Notes" description="Organized markdown notes with search, tags, and pinning are coming next." />
    </AppShell>
  );
}
