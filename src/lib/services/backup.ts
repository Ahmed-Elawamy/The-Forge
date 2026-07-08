/**
 * BackupService
 *
 * Handles all data-portability concerns for EngineerOS:
 *   - exportData()  — serialise every entity into a versioned JSON file
 *   - importData()  — parse, validate and restore a backup
 *   - resetData()   — wipe all known storage keys
 *
 * The backup envelope is:
 *   { "version": 1, "exportedAt": "<ISO string>", "data": { ...entities } }
 *
 * Versioning lets future code detect old backups and run migrations before
 * writing anything to storage.  Add a new case to `migrate()` when the
 * schema changes.
 *
 * Validation guards:
 *   - Every entity field that must be an array is verified to actually be one.
 *   - If a field is missing we use its default instead of crashing.
 *   - If the top-level structure is unrecognisable the whole import is rejected.
 */

import { dataProvider } from "@/lib/repositories/dataProvider";
import { storageKeys } from "@/lib/services/storage";
import { defaultRoadmap } from "@/features/roadmap/data/defaultRoadmap";
import type {
  Achievement,
  MockInterview,
  Note,
  Problem,
  Project,
  Settings,
  Stage,
  StudyGoal,
  StudySession,
} from "@/types/shared";

// ─── Schema version ─────────────────────────────────────────────────────────

export const CURRENT_SCHEMA_VERSION = 1;

// ─── Types ───────────────────────────────────────────────────────────────────

export interface BackupData {
  studySessions: StudySession[];
  goals: StudyGoal;
  roadmap: Stage[];
  notes: Note[];
  settings: Settings;
  projects: Project[];
  problems: Problem[];
  mockInterviews: MockInterview[];
  achievements: Achievement[];
}

export interface BackupEnvelope {
  version: number;
  exportedAt: string;
  data: BackupData;
}

export type ImportResult =
  | { ok: true; warnings: string[] }
  | { ok: false; error: string };

// ─── Defaults (mirrors storage.ts) ───────────────────────────────────────────

const defaultGoal: StudyGoal = {
  id: "daily",
  targetStudyHours: 3,
  targetLessons: 1,
  targetProblems: 2,
};

const defaultSettings: Settings = {
  dailyReminderEnabled: true,
  theme: "dark",
  locale: "ar",
};

// ─── Validation helpers ───────────────────────────────────────────────────────

function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validate a single entity field that should be an array.
 * Returns the value if valid, falls back to the default, and records a warning.
 */
function recoverArray<T>(
  raw: unknown,
  fieldName: string,
  fallback: T[],
  warnings: string[]
): T[] {
  if (raw === undefined || raw === null) return fallback;
  if (!isArray(raw)) {
    warnings.push(
      `"${fieldName}" was invalid (expected array, got ${typeof raw}) — using default.`
    );
    return fallback;
  }
  return raw as T[];
}

/**
 * Validate a field that should be a plain object.
 * Falls back to the default and records a warning if not.
 */
function recoverObject<T>(
  raw: unknown,
  fieldName: string,
  fallback: T,
  warnings: string[]
): T {
  if (raw === undefined || raw === null) return fallback;
  if (!isObject(raw)) {
    warnings.push(
      `"${fieldName}" was invalid (expected object, got ${typeof raw}) — using default.`
    );
    return fallback;
  }
  return raw as T;
}

// ─── Migration ────────────────────────────────────────────────────────────────

/**
 * Migrate data from an older schema version to the current one.
 * Add new cases here as the schema evolves — never remove old ones.
 */
function migrate(
  version: number,
  data: Record<string, unknown>
): Record<string, unknown> {
  let current = data;
  // Example: if (version < 2) { current = migrateV1ToV2(current); }
  void version; // suppress unused-var until first real migration is needed
  return current;
}

// ─── Export ───────────────────────────────────────────────────────────────────

export const BackupService = {
  /**
   * Collect all entity data from storage, wrap it in a versioned envelope,
   * and trigger a browser file-download of the resulting JSON.
   */
  async exportData(): Promise<void> {
    const [
      studySessions,
      goals,
      roadmap,
      notes,
      settings,
      projects,
      problems,
      mockInterviews,
      achievements,
    ] = await Promise.all([
      dataProvider.get<StudySession[]>(storageKeys.studySessions, []),
      dataProvider.get<StudyGoal>(storageKeys.goals, defaultGoal),
      dataProvider.get<Stage[]>(storageKeys.roadmap, defaultRoadmap),
      dataProvider.get<Note[]>(storageKeys.notes, []),
      dataProvider.get<Settings>(storageKeys.settings, defaultSettings),
      dataProvider.get<Project[]>(storageKeys.projects, []),
      dataProvider.get<Problem[]>(storageKeys.problems, []),
      dataProvider.get<MockInterview[]>(storageKeys.mockInterviews, []),
      dataProvider.get<Achievement[]>(storageKeys.achievements, []),
    ]);

    const envelope: BackupEnvelope = {
      version: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      data: {
        studySessions,
        goals,
        roadmap,
        notes,
        settings,
        projects,
        problems,
        mockInterviews,
        achievements,
      },
    };

    const blob = new Blob([JSON.stringify(envelope, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `engineeros-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  },

  // ─── Import ────────────────────────────────────────────────────────────────

  /**
   * Parse, validate, migrate, and restore a backup JSON string.
   * Returns { ok: true, warnings } or { ok: false, error }.
   * Nothing is written to storage if the top-level structure is invalid.
   */
  async importData(jsonString: string): Promise<ImportResult> {
    // 1. Parse
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      return { ok: false, error: "الملف غير صالح — لا يمكن قراءة JSON." };
    }

    // 2. Top-level structure check
    if (!isObject(parsed)) {
      return { ok: false, error: "الملف غير صالح — التنسيق غير معروف." };
    }

    if (typeof parsed.version !== "number") {
      return {
        ok: false,
        error: "الملف غير صالح — لا توجد حقل version. هل هذا ملف نسخ احتياطي EngineerOS؟",
      };
    }

    if (!isObject(parsed.data)) {
      return {
        ok: false,
        error: "الملف غير صالح — حقل data مفقود أو تالف.",
      };
    }

    // 3. Migrate from older versions if necessary
    const migratedData = migrate(
      parsed.version,
      parsed.data as Record<string, unknown>
    );

    // 4. Field-level recovery with warnings
    const warnings: string[] = [];
    const d = migratedData;

    const studySessions = recoverArray<StudySession>(
      d.studySessions,
      "studySessions",
      [],
      warnings
    );
    const notes = recoverArray<Note>(d.notes, "notes", [], warnings);
    const projects = recoverArray<Project>(d.projects, "projects", [], warnings);
    const problems = recoverArray<Problem>(d.problems, "problems", [], warnings);
    const mockInterviews = recoverArray<MockInterview>(
      d.mockInterviews,
      "mockInterviews",
      [],
      warnings
    );
    const achievements = recoverArray<Achievement>(
      d.achievements,
      "achievements",
      [],
      warnings
    );
    const roadmap = recoverArray<Stage>(
      d.roadmap,
      "roadmap",
      defaultRoadmap,
      warnings
    );
    const goals = recoverObject<StudyGoal>(d.goals, "goals", defaultGoal, warnings);
    const settings = recoverObject<Settings>(
      d.settings,
      "settings",
      defaultSettings,
      warnings
    );

    // 5. Write everything to storage
    await Promise.all([
      dataProvider.set(storageKeys.studySessions, studySessions),
      dataProvider.set(storageKeys.goals, goals),
      dataProvider.set(storageKeys.roadmap, roadmap),
      dataProvider.set(storageKeys.notes, notes),
      dataProvider.set(storageKeys.settings, settings),
      dataProvider.set(storageKeys.projects, projects),
      dataProvider.set(storageKeys.problems, problems),
      dataProvider.set(storageKeys.mockInterviews, mockInterviews),
      dataProvider.set(storageKeys.achievements, achievements),
    ]);

    return { ok: true, warnings };
  },

  // ─── Reset ────────────────────────────────────────────────────────────────

  /**
   * Remove every known storage key.  The caller is responsible for
   * confirming with the user before invoking this.
   */
  async resetData(): Promise<void> {
    await Promise.all(
      Object.values(storageKeys).map((key) => dataProvider.remove(key))
    );
  },
};
