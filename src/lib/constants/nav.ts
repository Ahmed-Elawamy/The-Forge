import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Map,
  CalendarCheck,
  BookOpen,
  FolderKanban,
  Puzzle,
  Binary,
  Workflow,
  Building2,
  Mic,
  NotebookText,
  Trophy,
  BarChart3,
  Settings,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Shown as a small pill on the sidebar item, e.g. a count or "New". */
  badge?: string;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      { label: "لوحة التحكم", href: "/dashboard", icon: LayoutDashboard },
      { label: "الخطة", href: "/roadmap", icon: Map },
      { label: "خطة اليوم", href: "/today", icon: CalendarCheck },
    ],
  },
  {
    title: "تعلم",
    items: [
      { label: "Learning", href: "/learning", icon: BookOpen },
      { label: "Projects", href: "/projects", icon: FolderKanban },
    ],
  },
  {
    title: "تدريب",
    items: [
      { label: "Problem Solving", href: "/problem-solving", icon: Puzzle },
      { label: "DSA", href: "/dsa", icon: Binary },
      { label: "Algorithms", href: "/algorithms", icon: Workflow },
      { label: "Architecture", href: "/architecture", icon: Building2 },
      { label: "Interview Prep", href: "/interview-prep", icon: Mic },
    ],
  },
  {
    title: "متابعة",
    items: [
      { label: "Notes", href: "/notes", icon: NotebookText },
      { label: "Achievements", href: "/achievements", icon: Trophy },
      { label: "Analytics", href: "/statistics", icon: BarChart3 },
    ],
  },
  {
    items: [{ label: "الإعدادات", href: "/settings", icon: Settings }],
  },
];
