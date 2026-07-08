"use client";

import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Stage } from "@/types/shared";

export interface NotesFilterState {
  search: string;
  stageId: string;
  moduleId: string;
  lessonId: string;
  onlyPinned: boolean;
  onlyFavorite: boolean;
}

interface NotesFiltersProps {
  filters: NotesFilterState;
  roadmap: Stage[];
  onChange: (filters: NotesFilterState) => void;
}

export function NotesFilters({ filters, roadmap, onChange }: NotesFiltersProps) {
  const set = (patch: Partial<NotesFilterState>) => onChange({ ...filters, ...patch });

  const selectedStage = roadmap.find((s) => s.id === filters.stageId);
  const selectedModule = selectedStage?.modules.find((m) => m.id === filters.moduleId);

  const hasActiveFilters =
    filters.search || filters.stageId || filters.moduleId || filters.lessonId ||
    filters.onlyPinned || filters.onlyFavorite;

  return (
    <div className="flex flex-col gap-3">
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary" />
        <Input
          value={filters.search}
          onChange={(e) => set({ search: e.target.value })}
          placeholder="ابحث في الملاحظات..."
          className="pr-9 text-sm"
          id="notes-search"
        />
      </div>

      {/* Filter row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Stage */}
        <select
          value={filters.stageId}
          onChange={(e) => set({ stageId: e.target.value, moduleId: "", lessonId: "" })}
          className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-ink-secondary focus:outline-none focus:ring-1 focus:ring-brand"
          aria-label="فلتر المرحلة"
        >
          <option value="">كل المراحل</option>
          {roadmap.map((s) => (
            <option key={s.id} value={s.id}>{s.title.split("—")[0]?.trim()}</option>
          ))}
        </select>

        {/* Module */}
        <select
          value={filters.moduleId}
          onChange={(e) => set({ moduleId: e.target.value, lessonId: "" })}
          disabled={!selectedStage}
          className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-ink-secondary focus:outline-none focus:ring-1 focus:ring-brand disabled:opacity-50"
          aria-label="فلتر الوحدة"
        >
          <option value="">كل الوحدات</option>
          {selectedStage?.modules.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </select>

        {/* Lesson */}
        <select
          value={filters.lessonId}
          onChange={(e) => set({ lessonId: e.target.value })}
          disabled={!selectedModule}
          className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-ink-secondary focus:outline-none focus:ring-1 focus:ring-brand disabled:opacity-50"
          aria-label="فلتر الدرس"
        >
          <option value="">كل الدروس</option>
          {selectedModule?.lessons.map((l) => (
            <option key={l.id} value={l.id}>{l.title}</option>
          ))}
        </select>

        {/* Pin / Favorite toggles */}
        <button
          onClick={() => set({ onlyPinned: !filters.onlyPinned })}
          className={`rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
            filters.onlyPinned
              ? "border-brand/40 bg-brand/15 text-brand"
              : "border-border bg-surface text-ink-tertiary hover:text-ink-secondary"
          }`}
        >
          📌 مثبتة
        </button>
        <button
          onClick={() => set({ onlyFavorite: !filters.onlyFavorite })}
          className={`rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
            filters.onlyFavorite
              ? "border-warning/40 bg-warning/10 text-warning"
              : "border-border bg-surface text-ink-tertiary hover:text-ink-secondary"
          }`}
        >
          ⭐ مفضلة
        </button>

        {/* Clear */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1 text-[11px] text-ink-tertiary"
            onClick={() => onChange({ search: "", stageId: "", moduleId: "", lessonId: "", onlyPinned: false, onlyFavorite: false })}
          >
            <X className="h-3.5 w-3.5" />
            مسح الفلاتر
          </Button>
        )}
      </div>
    </div>
  );
}
