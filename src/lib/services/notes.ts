import { storage } from "@/lib/services/storage";
import type { Note } from "@/types/shared";

export interface NoteFilter {
  stageId?: string;
  moduleId?: string;
  lessonId?: string;
  search?: string;
}

export const NoteService = {
  // ── Read ──────────────────────────────────────────────────────────────────

  async getAllNotes(): Promise<Note[]> {
    return storage.getNotes();
  },

  async getNoteForLesson(lessonId: string): Promise<Note | undefined> {
    const notes = await storage.getNotes();
    return notes.find((n) => n.lessonId === lessonId);
  },

  async filterNotes(filter: NoteFilter): Promise<Note[]> {
    const notes = await storage.getNotes();
    return notes.filter((n) => {
      if (filter.stageId && n.stageId !== filter.stageId) return false;
      if (filter.moduleId && n.moduleId !== filter.moduleId) return false;
      if (filter.lessonId && n.lessonId !== filter.lessonId) return false;
      if (filter.search) {
        const q = filter.search.toLowerCase();
        const haystack = `${n.title} ${n.body}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  },

  // ── Write ─────────────────────────────────────────────────────────────────

  async saveNote(note: Omit<Note, "id" | "createdAt" | "updatedAt">): Promise<Note> {
    const notes = await storage.getNotes();
    const now = new Date().toISOString();
    const newNote: Note = {
      ...note,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      tags: note.tags ?? [],
    };
    await storage.saveNotes([...notes, newNote]);
    return newNote;
  },

  async updateNote(id: string, patch: Partial<Omit<Note, "id" | "createdAt">>): Promise<void> {
    const notes = await storage.getNotes();
    const idx = notes.findIndex((n) => n.id === id);
    if (idx < 0) return;
    const existing = notes[idx] as Note;
    notes[idx] = { ...existing, ...patch, id: existing.id, updatedAt: new Date().toISOString() } as Note;
    await storage.saveNotes(notes);
  },

  async deleteNote(id: string): Promise<void> {
    const notes = await storage.getNotes();
    await storage.saveNotes(notes.filter((n) => n.id !== id));
  },

  // ── Lesson shortcut (backwards-compat) ────────────────────────────────────

  async saveNoteForLesson(
    lessonId: string,
    title: string,
    body: string,
    context?: { lessonTitle?: string; moduleId?: string; moduleTitle?: string; stageId?: string; stageTitle?: string }
  ): Promise<void> {
    const notes = await storage.getNotes();
    const existingIdx = notes.findIndex((n) => n.lessonId === lessonId);
    const now = new Date().toISOString();

    if (existingIdx >= 0) {
      const existing = notes[existingIdx] as Note;
      notes[existingIdx] = {
        ...existing,
        title,
        body,
        updatedAt: now,
        ...(context ?? {}),
        lessonId,
      } as Note;
    } else {
      notes.push({
        id: crypto.randomUUID(),
        title,
        body,
        tags: [],
        createdAt: now,
        updatedAt: now,
        lessonId,
        ...(context ?? {}),
      } as Note);
    }
    await storage.saveNotes(notes);
  },
};
