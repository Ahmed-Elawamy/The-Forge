"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { RightPanel } from "@/components/layout/RightPanel";
import { MobileNav } from "@/components/layout/MobileNav";

interface AppShellProps {
  title: string;
  subtitle?: string;
  currentStreak?: number;
  showRightPanel?: boolean;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({
  title,
  subtitle,
  currentStreak = 0,
  showRightPanel = true,
  headerAction,
  children,
}: AppShellProps) {
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);

  return (
    <div className="flex h-dvh bg-canvas">
      <Sidebar currentStreak={currentStreak} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={title}
          subtitle={subtitle}
          headerAction={headerAction}
          onToggleRightPanel={
            showRightPanel ? () => setIsRightPanelOpen((v) => !v) : undefined
          }
        />
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="mx-auto max-w-6xl px-4 py-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>

      {showRightPanel && <RightPanel isOpen={isRightPanelOpen} />}

      <MobileNav onOpenMore={() => {}} />
    </div>
  );
}
