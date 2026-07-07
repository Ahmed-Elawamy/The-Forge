import { Badge } from "@/components/ui/badge";
import type { Difficulty } from "@/types/shared";

const DIFFICULTY_CONFIG: Record<Difficulty, { label: string; variant: "success" | "warning" | "danger" }> = {
  easy: { label: "Easy", variant: "success" },
  medium: { label: "Medium", variant: "warning" },
  hard: { label: "Hard", variant: "danger" },
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  const config = DIFFICULTY_CONFIG[difficulty];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
