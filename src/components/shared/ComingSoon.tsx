import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/**
 * Placeholder for modules planned in the spec but not yet built out
 * (Learning, Projects, DSA, Algorithms, Architecture, Interview Prep,
 * Notes, Achievements, Statistics, Settings). Keeps every sidebar link
 * live and on-brand instead of 404ing, and doubles as a visual spec
 * for what each module will need once it's built for real.
 */
export function ComingSoon({ icon: Icon, title, description }: ComingSoonProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface-raised">
        <Icon className="h-5 w-5 text-brand" strokeWidth={2} />
      </div>
      <CardContent className="flex flex-col items-center gap-2 p-0">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-base font-semibold text-ink-primary">{title}</h2>
          <Badge variant="brand">قيد الدراسة</Badge>
        </div>
        <p className="max-w-sm text-[13px] text-ink-secondary">{description}</p>
      </CardContent>
    </Card>
  );
}
