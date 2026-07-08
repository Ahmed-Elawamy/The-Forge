"use client";

import { Cpu } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SkillTracker } from "@/features/skills/components/SkillTracker";

const ALGORITHMS_TOPICS = [
  "Sorting",
  "Searching",
  "Sliding Window",
  "Two Pointers",
  "Greedy",
  "Divide & Conquer",
  "BFS (Breadth-First Search)",
  "DFS (Depth-First Search)",
  "Binary Search",
  "Prefix Sum"
];

export default function AlgorithmsPage() {
  return (
    <AppShell 
      title="Algorithms" 
      subtitle="تتبع تقدمك في الخوارزميات (Algorithms)." 
      showRightPanel={false}
    >
      <div className="mx-auto max-w-3xl">
        <SkillTracker category="algorithms" defaultTopics={ALGORITHMS_TOPICS} />
      </div>
    </AppShell>
  );
}
