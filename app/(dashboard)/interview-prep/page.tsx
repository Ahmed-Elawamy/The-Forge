import { Mic } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ComingSoon } from "@/components/shared/ComingSoon";

export default function InterviewPrepPage() {
  return (
    <AppShell title="Interview Prep" subtitle="Mock interviews across every track." showRightPanel={false}>
      <ComingSoon icon={Mic} title="Interview Prep" description="Mock interview tracking across Behavioral, JavaScript, React, System Design and more, with attempts, scores, and weaknesses, is coming next." />
    </AppShell>
  );
}
