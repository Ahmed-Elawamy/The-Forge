"use client";

import { Pin, Star, Pencil, Trash2, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Note } from "@/types/shared";

interface NoteCardProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onTogglePin: (id: string, pinned: boolean) => void;
  onToggleFavorite: (id: string, favorite: boolean) => void;
}

export function NoteCard({ note, onEdit, onDelete, onTogglePin, onToggleFavorite }: NoteCardProps) {
  const updatedAt = new Intl.DateTimeFormat("ar-EG", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(note.updatedAt));

  const hasLessonLink = !!(note.lessonId || note.moduleId || note.stageId);

  return (
    <Card
      className={cn(
        "group flex flex-col gap-0 transition-all duration-200 hover:border-border hover:shadow-glow",
        note.pinned && "border-brand/30 ring-1 ring-brand/20"
      )}
    >
      <CardContent className="flex flex-col gap-3 p-4">
        {/* Header row */}
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-sm font-semibold text-ink-primary">{note.title}</p>
            {hasLessonLink && (
              <div className="mt-0.5 flex items-center gap-1 text-[10px] text-ink-tertiary">
                <BookOpen className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  {[note.stageTitle?.split("—")[0]?.trim(), note.moduleTitle, note.lessonTitle]
                    .filter(Boolean)
                    .join(" › ")}
                </span>
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={() => onToggleFavorite(note.id, !note.favorite)}
              aria-label={note.favorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
              className={cn(
                "rounded-md p-1 transition-colors",
                note.favorite ? "text-warning hover:text-warning/70" : "text-ink-tertiary opacity-0 group-hover:opacity-100 hover:text-warning"
              )}
            >
              <Star className={cn("h-3.5 w-3.5", note.favorite && "fill-warning")} />
            </button>
            <button
              onClick={() => onTogglePin(note.id, !note.pinned)}
              aria-label={note.pinned ? "إلغاء التثبيت" : "تثبيت"}
              className={cn(
                "rounded-md p-1 transition-colors",
                note.pinned ? "text-brand hover:text-brand/70" : "text-ink-tertiary opacity-0 group-hover:opacity-100 hover:text-brand"
              )}
            >
              <Pin className={cn("h-3.5 w-3.5", note.pinned && "fill-brand")} />
            </button>
          </div>
        </div>

        {/* Body preview */}
        {note.body && (
          <p className="line-clamp-3 text-[12px] leading-relaxed text-ink-secondary">{note.body}</p>
        )}

        {/* Tags */}
        {note.tags && note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {note.tags.map((tag) => (
              <Badge key={tag} variant="default" className="text-[10px] px-2 py-0">
                #{tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-border-subtle pt-2">
          <span className="text-[10px] text-ink-tertiary">{updatedAt}</span>
          <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onEdit(note)}
              aria-label="تعديل"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-danger hover:bg-danger/10 hover:text-danger"
              onClick={() => onDelete(note.id)}
              aria-label="حذف"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
