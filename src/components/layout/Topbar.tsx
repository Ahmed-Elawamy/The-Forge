"use client";

import { Search, Bell, PanelRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopbarProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  onToggleRightPanel?: () => void;
}

export function Topbar({ title, subtitle, headerAction, onToggleRightPanel }: TopbarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-canvas/95 px-4 backdrop-blur lg:px-6">
      <div className="min-w-0" dir="auto">
        <h1 className="truncate font-display text-[15px] font-semibold leading-tight text-ink-primary">
          {title}
        </h1>
        {subtitle && (
          <p className="truncate text-[12px] leading-tight text-ink-secondary">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {headerAction && <div className="mr-2">{headerAction}</div>}
        <button
          className="hidden items-center gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-ink-tertiary transition-colors hover:bg-surface-hover sm:flex"
          aria-label="البحث في Forge"
        >
          <Search className="h-3.5 w-3.5" />
          <span>بحث</span>
          <kbd className="ml-4 rounded border border-border bg-surface-raised px-1.5 py-0.5 font-mono text-[10px] text-ink-tertiary">
            ⌘K
          </kbd>
        </button>

        <Button variant="ghost" size="icon" aria-label="الإشعارات">
          <Bell className="h-4 w-4" />
        </Button>

        {onToggleRightPanel && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="تبديل Mentor Panel"
            onClick={onToggleRightPanel}
            className="hidden xl:inline-flex"
          >
            <PanelRight className="h-4 w-4" />
          </Button>
        )}

        <div className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-brand to-brand-hover" />
      </div>
    </header>
  );
}
