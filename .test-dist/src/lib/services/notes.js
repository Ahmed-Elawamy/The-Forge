"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NoteService = void 0;
const storage_1 = require("@/lib/services/storage");
exports.NoteService = {
    // ── Read ──────────────────────────────────────────────────────────────────
    async getAllNotes() {
        return storage_1.storage.getNotes();
    },
    async getNoteForLesson(lessonId) {
        const notes = await storage_1.storage.getNotes();
        return notes.find((n) => n.lessonId === lessonId);
    },
    async filterNotes(filter) {
        const notes = await storage_1.storage.getNotes();
        return notes.filter((n) => {
            if (filter.stageId && n.stageId !== filter.stageId)
                return false;
            if (filter.moduleId && n.moduleId !== filter.moduleId)
                return false;
            if (filter.lessonId && n.lessonId !== filter.lessonId)
                return false;
            if (filter.search) {
                const q = filter.search.toLowerCase();
                const haystack = `${n.title} ${n.body}`.toLowerCase();
                if (!haystack.includes(q))
                    return false;
            }
            return true;
        });
    },
    // ── Write ─────────────────────────────────────────────────────────────────
    async saveNote(note) {
        const notes = await storage_1.storage.getNotes();
        const now = new Date().toISOString();
        const newNote = {
            ...note,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
            tags: note.tags ?? [],
        };
        await storage_1.storage.saveNotes([...notes, newNote]);
        return newNote;
    },
    async updateNote(id, patch) {
        const notes = await storage_1.storage.getNotes();
        const idx = notes.findIndex((n) => n.id === id);
        if (idx < 0)
            return;
        const existing = notes[idx];
        notes[idx] = { ...existing, ...patch, id: existing.id, updatedAt: new Date().toISOString() };
        await storage_1.storage.saveNotes(notes);
    },
    async deleteNote(id) {
        const notes = await storage_1.storage.getNotes();
        await storage_1.storage.saveNotes(notes.filter((n) => n.id !== id));
    },
    // ── Lesson shortcut (backwards-compat) ────────────────────────────────────
    async saveNoteForLesson(lessonId, title, body, context) {
        const notes = await storage_1.storage.getNotes();
        const existingIdx = notes.findIndex((n) => n.lessonId === lessonId);
        const now = new Date().toISOString();
        if (existingIdx >= 0) {
            const existing = notes[existingIdx];
            notes[existingIdx] = {
                ...existing,
                title,
                body,
                updatedAt: now,
                ...(context ?? {}),
                lessonId,
            };
        }
        else {
            notes.push({
                id: crypto.randomUUID(),
                title,
                body,
                tags: [],
                createdAt: now,
                updatedAt: now,
                lessonId,
                ...(context ?? {}),
            });
        }
        await storage_1.storage.saveNotes(notes);
    },
};
