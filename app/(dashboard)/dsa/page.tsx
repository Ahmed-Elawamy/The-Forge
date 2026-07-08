"use client";

import { Binary } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SkillTracker } from "@/features/skills/components/SkillTracker";

const DSA_TOPICS = [
  "Arrays",
  "Strings",
  "Hash Tables",
  "Stack",
  "Queue",
  "Linked List",
  "Trees",
  "Graphs",
  "Heap",
  "Recursion",
  "Backtracking",
  "Dynamic Programming"
];

export default function DSAPage() {
  return (
    <AppShell 
      title="Data Structures" 
      subtitle="تتبع تقدمك في هياكل البيانات (DSA)." 
      showRightPanel={false}
    >
      <div className="mx-auto max-w-3xl">
        <SkillTracker category="dsa" defaultTopics={DSA_TOPICS} />
      </div>
    </AppShell>
  );
}
