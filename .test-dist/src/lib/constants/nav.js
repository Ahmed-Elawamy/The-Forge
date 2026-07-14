"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NAV_SECTIONS = void 0;
const lucide_react_1 = require("lucide-react");
exports.NAV_SECTIONS = [
    {
        items: [
            { label: "لوحة التحكم", href: "/dashboard", icon: lucide_react_1.LayoutDashboard },
            { label: "الخطة", href: "/roadmap", icon: lucide_react_1.Map },
            { label: "خطة اليوم", href: "/today", icon: lucide_react_1.CalendarCheck },
        ],
    },
    {
        title: "تعلم",
        items: [
            { label: "Learning", href: "/learning", icon: lucide_react_1.BookOpen },
            { label: "Projects", href: "/projects", icon: lucide_react_1.FolderKanban },
        ],
    },
    {
        title: "تدريب",
        items: [
            { label: "Problem Solving", href: "/problem-solving", icon: lucide_react_1.Puzzle },
            { label: "DSA", href: "/dsa", icon: lucide_react_1.Binary },
            { label: "Algorithms", href: "/algorithms", icon: lucide_react_1.Workflow },
            { label: "Architecture", href: "/architecture", icon: lucide_react_1.Building2 },
            { label: "Interview Prep", href: "/interview-prep", icon: lucide_react_1.Mic },
        ],
    },
    {
        title: "متابعة",
        items: [
            { label: "Notes", href: "/notes", icon: lucide_react_1.NotebookText },
            { label: "Achievements", href: "/achievements", icon: lucide_react_1.Trophy },
            { label: "Analytics", href: "/statistics", icon: lucide_react_1.BarChart3 },
        ],
    },
    {
        items: [{ label: "الإعدادات", href: "/settings", icon: lucide_react_1.Settings }],
    },
];
