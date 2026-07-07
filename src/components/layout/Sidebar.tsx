"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Terminal, Flame } from "lucide-react";
import { NAV_SECTIONS } from "@/lib/constants/nav";
import { cn } from "@/lib/utils";

interface SidebarProps {
  currentStreak: number;
}

export function Sidebar({ currentStreak }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-canvas lg:flex">
      <div className="flex h-14 items-center gap-2 border-b border-border px-5">
        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-brand-foreground">
          <Terminal className="h-3.5 w-3.5" strokeWidth={2.5} />
        </div>
        <span className="font-display text-[15px] font-semibold tracking-tight">
          EngineerOS
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_SECTIONS.map((section, i) => (
          <div key={i} className={cn(i > 0 && "mt-5")}>
            {section.title && (
              <p className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-ink-tertiary">
                {section.title}
              </p>
            )}
            <ul className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const isActive = pathname?.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                        isActive
                          ? "bg-surface-raised text-ink-primary"
                          : "text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          isActive ? "text-brand" : "text-ink-tertiary group-hover:text-ink-secondary"
                        )}
                        strokeWidth={2}
                      />
                      <span className="truncate">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto rounded-full bg-brand-muted px-1.5 py-0.5 text-[10px] font-medium text-brand">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-border p-3">
        <div className="flex items-center gap-2.5 rounded-md bg-surface px-2.5 py-2">
          <Flame className="h-4 w-4 text-warning" strokeWidth={2} />
          <div className="flex flex-col leading-tight">
            <span className="tabular-mono text-[13px] font-semibold text-ink-primary">
              {currentStreak}d Study streak
            </span>
            <span className="text-[11px] text-ink-tertiary">حافظ عليه اليوم</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
