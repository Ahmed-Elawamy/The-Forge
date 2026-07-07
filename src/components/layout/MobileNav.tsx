"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Map, CalendarCheck, BarChart3, Menu } from "lucide-react";
import { cn } from "@/lib/utils";

const PRIMARY_ITEMS = [
  { label: "الرئيسية", href: "/dashboard", icon: LayoutDashboard },
  { label: "الخطة", href: "/roadmap", icon: Map },
  { label: "اليوم", href: "/today", icon: CalendarCheck },
  { label: "Analytics", href: "/statistics", icon: BarChart3 },
];

export function MobileNav({ onOpenMore }: { onOpenMore: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-center border-t border-border bg-canvas/95 backdrop-blur lg:hidden">
      <ul className="flex w-full items-center justify-around">
        {PRIMARY_ITEMS.map((item) => {
          const isActive = pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-medium",
                  isActive ? "text-brand" : "text-ink-tertiary"
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
                {item.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button
            onClick={onOpenMore}
            className="flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-medium text-ink-tertiary"
          >
            <Menu className="h-5 w-5" strokeWidth={2} />
            المزيد
          </button>
        </li>
      </ul>
    </nav>
  );
}
