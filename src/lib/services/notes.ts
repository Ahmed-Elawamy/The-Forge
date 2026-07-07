import { storage } from "@/lib/services/storage";
import type { Note } from "@/types/shared";

export const NoteService = {
  async getNoteForLesson(lessonId: string): Promise<Note | undefined> {
    const notes = await storage.getNotes();
    return notes.find((n) => n.id === lessonId);
  },

  async saveNoteForLesson(lessonId: string, title: string, body: string): Promise<void> {
    const notes = await storage.getNotes();
    const existingIndex = notes.findIndex((n) => n.id === lessonId);

    const updatedNote: Note = {
      id: lessonId,
      title,
      body,
      tags: [], // Tags can be added later
      updatedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      notes[existingIndex] = updatedNote;
    } else {
      notes.push(updatedNote);
    }

    await storage.saveNotes(notes);
  },
};
