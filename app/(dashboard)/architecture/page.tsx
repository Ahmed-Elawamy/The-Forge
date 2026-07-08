"use client";

import { Layers } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { SkillTracker } from "@/features/skills/components/SkillTracker";

const ARCHITECTURE_TOPICS = [
  "SOLID Principles",
  "DRY (Don't Repeat Yourself)",
  "KISS (Keep It Simple, Stupid)",
  "YAGNI (You Aren't Gonna Need It)",
  "Composition over Inheritance",
  "Design Patterns",
  "Layered Architecture",
  "Feature Architecture",
  "Modular Architecture",
  "Dependency Injection",
  "Scalability",
  "Maintainability"
];

export default function ArchitecturePage() {
  return (
    <AppShell 
      title="Architecture" 
      subtitle="تتبع تعلمك في هندسة البرمجيات والتصميم (Architecture)." 
      showRightPanel={false}
    >
      <div className="mx-auto max-w-3xl">
        <SkillTracker category="architecture" defaultTopics={ARCHITECTURE_TOPICS} />
      </div>
    </AppShell>
  );
}
