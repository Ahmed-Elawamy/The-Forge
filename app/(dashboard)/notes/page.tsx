"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, NotebookText, Pin, Star } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { NoteCard } from "@/features/notes/components/NoteCard";
import { NoteForm } from "@/features/notes/components/NoteForm";
import { NotesFilters, type NotesFilterState } from "@/features/notes/components/NotesFilters";
import { NoteService } from "@/lib/services/notes";
import { storage } from "@/lib/services/storage";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import { recalculateRoadmap } from "@/features/roadmap/utils/progress";
import type { Note, Stage } from "@/types/shared";

const DEFAULT_FILTERS: NotesFilterState = {
  search: "",
  stageId: "",
  moduleId: "",
  lessonId: "",
  onlyPinned: false,
  onlyFavorite: false,
};

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [roadmap, setRoadmap] = useState<Stage[]>([]);
  const [filters, setFilters] = useState<NotesFilterState>(DEFAULT_FILTERS);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // ── Load data ──────────────────────────────────────────────────────────────
  const loadNotes = useCallback(async () => {
    const stored = await NoteService.getAllNotes();
    // Sort: pinned first, then by updatedAt desc
    stored.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
    setNotes(stored);
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      loadNotes(),
      storage.getRoadmap(recalculateRoadmap(defaultRoadmap, [])),
    ]).then(([, storedRoadmap]) => {
      if (!cancelled) setRoadmap(storedRoadmap);
    });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Filtered view ─────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return notes.filter((n) => {
      if (filters.onlyPinned && !n.pinned) return false;
      if (filters.onlyFavorite && !n.favorite) return false;
      if (filters.stageId && n.stageId !== filters.stageId) return false;
      if (filters.moduleId && n.moduleId !== filters.moduleId) return false;
      if (filters.lessonId && n.lessonId !== filters.lessonId) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const hay = `${n.title} ${n.body} ${n.tags?.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notes, filters]);

  // Pinned notes shown at top
  const pinnedNotes = filtered.filter((n) => n.pinned);
  const unpinnedNotes = filtered.filter((n) => !n.pinned);

  // ── CRUD handlers ─────────────────────────────────────────────────────────
  const handleSaved = async (saved: Note) => {
    setIsCreating(false);
    setEditingNote(null);
    await loadNotes();
    // Scroll to top so new/updated note is visible
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string) => {
    if (deleteConfirmId !== id) {
      // First click — show inline confirmation
      setDeleteConfirmId(id);
      return;
    }
    await NoteService.deleteNote(id);
    setDeleteConfirmId(null);
    await loadNotes();
  };

  const handleTogglePin = async (id: string, pinned: boolean) => {
    await NoteService.updateNote(id, { pinned });
    await loadNotes();
  };

  const handleToggleFavorite = async (id: string, favorite: boolean) => {
    await NoteService.updateNote(id, { favorite });
    await loadNotes();
  };

  const handleEdit = (note: Note) => {
    setIsCreating(false);
    setEditingNote(note);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNewNote = () => {
    setEditingNote(null);
    setIsCreating(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ── Stats ──────────────────────────────────────────────────────────────────
  const pinnedCount = notes.filter((n) => n.pinned).length;
  const favoriteCount = notes.filter((n) => n.favorite).length;

  return (
    <AppShell
      title="الملاحظات"
      subtitle={`${notes.length} ملاحظة محفوظة`}
      showRightPanel={false}
      headerAction={
        <Button size="sm" className="gap-1.5" onClick={handleNewNote} id="btn-new-note">
          <Plus className="h-4 w-4" />
          ملاحظة جديدة
        </Button>
      }
    >
      <div className="flex flex-col gap-6">

        {/* Create / Edit form */}
        {(isCreating || editingNote) && (
          <NoteForm
            note={editingNote ?? undefined}
            roadmap={roadmap}
            onSaved={handleSaved}
            onCancel={() => { setIsCreating(false); setEditingNote(null); }}
          />
        )}

        {/* Quick stats */}
        {notes.length > 0 && !isCreating && !editingNote && (
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[12px] text-ink-secondary">
              <NotebookText className="h-3.5 w-3.5 text-brand" />
              <span className="font-medium text-ink-primary">{notes.length}</span> ملاحظة
            </div>
            {pinnedCount > 0 && (
              <div className="flex items-center gap-1.5 rounded-lg border border-brand/20 bg-brand/5 px-3 py-2 text-[12px] text-brand">
                <Pin className="h-3.5 w-3.5" />
                <span className="font-medium">{pinnedCount}</span> مثبتة
              </div>
            )}
            {favoriteCount > 0 && (
              <div className="flex items-center gap-1.5 rounded-lg border border-warning/20 bg-warning/5 px-3 py-2 text-[12px] text-warning">
                <Star className="h-3.5 w-3.5" />
                <span className="font-medium">{favoriteCount}</span> مفضلة
              </div>
            )}
          </div>
        )}

        {/* Filters */}
        <NotesFilters filters={filters} roadmap={roadmap} onChange={setFilters} />

        {/* Empty state */}
        {notes.length === 0 && !isCreating && (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border-subtle py-20 text-center">
            <NotebookText className="h-10 w-10 text-ink-tertiary" />
            <div>
              <p className="text-sm font-medium text-ink-primary">لا توجد ملاحظات بعد</p>
              <p className="mt-1 text-xs text-ink-tertiary">ابدأ بكتابة ملاحظتك الأولى، أو قم بإضافة ملاحظة من صفحة الدرس.</p>
            </div>
            <Button size="sm" onClick={handleNewNote}>
              <Plus className="mr-1.5 h-4 w-4" />
              ملاحظة جديدة
            </Button>
          </div>
        )}

        {/* No results after filtering */}
        {notes.length > 0 && filtered.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border-subtle py-12 text-center">
            <p className="text-sm text-ink-secondary">لا توجد نتائج تطابق الفلاتر المحددة.</p>
          </div>
        )}

        {/* Pinned notes section */}
        {pinnedNotes.length > 0 && (
          <section>
            <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-tertiary">
              <Pin className="h-3 w-3" /> مثبتة
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {pinnedNotes.map((note) => (
                <NoteCardWithConfirm
                  key={note.id}
                  note={note}
                  deleteConfirmId={deleteConfirmId}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onCancelDelete={() => setDeleteConfirmId(null)}
                  onTogglePin={handleTogglePin}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* All other notes */}
        {unpinnedNotes.length > 0 && (
          <section>
            {pinnedNotes.length > 0 && (
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-ink-tertiary">
                باقي الملاحظات
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {unpinnedNotes.map((note) => (
                <NoteCardWithConfirm
                  key={note.id}
                  note={note}
                  deleteConfirmId={deleteConfirmId}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onCancelDelete={() => setDeleteConfirmId(null)}
                  onTogglePin={handleTogglePin}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}

// ─── NoteCard with inline delete confirmation ─────────────────────────────────

interface NoteCardWithConfirmProps {
  note: Note;
  deleteConfirmId: string | null;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onCancelDelete: () => void;
  onTogglePin: (id: string, pinned: boolean) => void;
  onToggleFavorite: (id: string, favorite: boolean) => void;
}

function NoteCardWithConfirm({
  note, deleteConfirmId, onEdit, onDelete, onCancelDelete,
  onTogglePin, onToggleFavorite,
}: NoteCardWithConfirmProps) {
  if (deleteConfirmId === note.id) {
    return (
      <div className="flex flex-col gap-2 rounded-xl border border-danger/30 bg-danger/5 p-4">
        <p className="text-sm font-medium text-ink-primary">حذف هذه الملاحظة؟</p>
        <p className="text-[12px] text-ink-tertiary line-clamp-1">{note.title}</p>
        <div className="flex gap-2 pt-1">
          <Button
            size="sm"
            className="bg-danger hover:bg-danger/80 text-white h-8 flex-1"
            onClick={() => onDelete(note.id)}
          >
            حذف نهائياً
          </Button>
          <Button variant="outline" size="sm" className="h-8 flex-1" onClick={onCancelDelete}>
            إلغاء
          </Button>
        </div>
      </div>
    );
  }

  return (
    <NoteCard
      note={note}
      onEdit={onEdit}
      onDelete={onDelete}
      onTogglePin={onTogglePin}
      onToggleFavorite={onToggleFavorite}
    />
  );
}
