import { BookOpen, Puzzle, FolderKanban, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TaskCategory } from "@/features/today/types";

const CONFIG: Record<TaskCategory, { label: string; icon: typeof BookOpen; variant: "brand" | "warning" | "success" | "default" }> = {
  learning: { label: "Learning", icon: BookOpen, variant: "brand" },
  practice: { label: "Practice", icon: Puzzle, variant: "warning" },
  project: { label: "Project", icon: FolderKanban, variant: "success" },
  review: { label: "مراجعة", icon: RotateCcw, variant: "default" },
};

export function CategoryBadge({ category }: { category: TaskCategory }) {
  const config = CONFIG[category];
  const Icon = config.icon;
  return (
    <Badge variant={config.variant}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
