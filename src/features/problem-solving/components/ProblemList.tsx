import { Button } from "@/components/ui/button";
import { Edit2, Trash2 } from "lucide-react";
import type { Problem } from "@/types/shared";

interface ProblemListProps {
  problems: Problem[];
  onEdit: (problem: Problem) => void;
  onDelete: (id: string) => void;
}

const DIFFICULTY_MAP = {
  easy: { label: "Easy", className: "bg-success/10 text-success" },
  medium: { label: "Medium", className: "bg-warning/10 text-warning" },
  hard: { label: "Hard", className: "bg-danger/10 text-danger" },
};

const STATUS_MAP = {
  unsolved: { label: "لم تُحل", className: "bg-surface-hover text-ink-secondary" },
  solved: { label: "محلولة", className: "bg-brand/10 text-brand" },
  review: { label: "مراجعة", className: "bg-warning/10 text-warning" },
};

export function ProblemList({ problems, onEdit, onDelete }: ProblemListProps) {
  if (problems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border border-dashed py-16 text-center">
        <p className="text-sm text-ink-secondary">لا توجد مسائل مضافة بعد.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface-raised overflow-hidden overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface-hover/50 text-xs font-medium uppercase text-ink-tertiary">
          <tr>
            <th className="px-4 py-3 text-right">المسألة</th>
            <th className="px-4 py-3 text-right">المنصة</th>
            <th className="px-4 py-3 text-right">الموضوع</th>
            <th className="px-4 py-3 text-right">الصعوبة</th>
            <th className="px-4 py-3 text-right">الحالة</th>
            <th className="px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {problems.map((problem) => {
            const diff = DIFFICULTY_MAP[problem.difficulty];
            const stat = STATUS_MAP[problem.status];
            return (
              <tr key={problem.id} className="hover:bg-surface-hover/20 transition-colors">
                <td className="px-4 py-3">
                  <span className="font-medium text-ink-primary">{problem.title}</span>
                  {problem.notes && (
                    <p className="mt-1 line-clamp-1 text-xs text-ink-tertiary max-w-xs">{problem.notes}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-ink-secondary">{problem.platform}</td>
                <td className="px-4 py-3 text-ink-secondary">{problem.topic}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${diff.className}`}>
                    {diff.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${stat.className}`}>
                    {stat.label}
                  </span>
                </td>
                <td className="px-4 py-3 text-left">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-ink-tertiary hover:text-brand hover:bg-brand/10" onClick={() => onEdit(problem)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-ink-tertiary hover:text-danger hover:bg-danger/10" onClick={() => onDelete(problem.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
