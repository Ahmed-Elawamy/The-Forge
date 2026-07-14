import { BookOpen, Puzzle, FolderKanban, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type CategoryConfig = {
  label: string;
  icon: typeof BookOpen;
  variant: "brand" | "warning" | "success" | "default";
};

const CONFIG: Record<string, CategoryConfig> = {
  study: { label: "Study", icon: BookOpen, variant: "brand" },
  practice: { label: "Practice", icon: Puzzle, variant: "warning" },
  project: { label: "Project", icon: FolderKanban, variant: "success" },
  review: { label: "Review", icon: RotateCcw, variant: "default" },
};

const DEFAULT_CONFIG: CategoryConfig = {
  label: "Study",
  icon: BookOpen,
  variant: "brand",
};

export function CategoryBadge({ category }: { category: string }) {
  const config = CONFIG[category] ?? DEFAULT_CONFIG;
  const Icon = config.icon;
  return (
    <Badge variant={config.variant}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
