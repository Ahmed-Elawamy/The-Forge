import { FolderKanban, Edit2, Trash2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/shared";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

const STATUS_MAP = {
  "not-started": { label: "لم يبدأ", className: "text-ink-tertiary bg-surface-hover" },
  "in-progress": { label: "قيد التنفيذ", className: "text-brand bg-brand/10" },
  "completed": { label: "مكتمل", className: "text-success bg-success/10" },
};

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
  const statusDef = STATUS_MAP[project.status];

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-hover text-brand">
            <FolderKanban className="h-5 w-5" />
          </div>
          <div>
            <CardTitle className="text-base">{project.title}</CardTitle>
            <div className="mt-1 flex items-center gap-2">
              <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", statusDef.className)}>
                {statusDef.label}
              </span>
              {project.completedAt && (
                <span className="text-[10px] text-ink-tertiary">
                  اكتمل في {new Date(project.completedAt).toLocaleDateString("ar-EG")}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-ink-tertiary hover:text-brand hover:bg-brand/10" onClick={() => onEdit(project)}>
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-ink-tertiary hover:text-danger hover:bg-danger/10" onClick={() => onDelete(project.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-4">
        {project.notes && (
          <p className="line-clamp-2 text-sm text-ink-secondary">{project.notes}</p>
        )}
        
        {project.technologies.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.map(tech => (
              <span key={tech} className="rounded-md border border-border-subtle bg-surface-raised px-2 py-0.5 text-[10px] text-ink-secondary">
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-col gap-1.5 pt-2">
          <div className="flex items-center justify-between text-xs text-ink-tertiary">
            <span>التقدم</span>
            <span>{project.progress}%</span>
          </div>
          <Progress value={project.progress} />
        </div>
      </CardContent>
    </Card>
  );
}
