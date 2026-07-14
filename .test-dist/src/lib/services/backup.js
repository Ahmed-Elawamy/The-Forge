"use strict";
/**
 * BackupService
 *
 * Handles all data-portability concerns for Forge:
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackupService = exports.CURRENT_SCHEMA_VERSION = void 0;
const dataProvider_1 = require("@/lib/repositories/dataProvider");
const storage_1 = require("@/lib/services/storage");
const defaultRoadmap_1 = require("@/features/roadmap/data/defaultRoadmap");
// ─── Schema version ─────────────────────────────────────────────────────────
exports.CURRENT_SCHEMA_VERSION = 1;
// ─── Defaults (mirrors storage.ts) ───────────────────────────────────────────
const defaultGoal = {
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
};
const defaultSettings = {
    dailyReminderEnabled: true,
    theme: "dark",
    locale: "ar",
};
// ─── Validation helpers ───────────────────────────────────────────────────────
function isArray(value) {
    return Array.isArray(value);
}
function isObject(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
/**
 * Validate a single entity field that should be an array.
 * Returns the value if valid, falls back to the default, and records a warning.
 */
function recoverArray(raw, fieldName, fallback, warnings) {
    if (raw === undefined || raw === null)
        return fallback;
    if (!isArray(raw)) {
        warnings.push(`"${fieldName}" was invalid (expected array, got ${typeof raw}) — using default.`);
        return fallback;
    }
    return raw;
}
/**
 * Validate a field that should be a plain object.
 * Falls back to the default and records a warning if not.
 */
function recoverObject(raw, fieldName, fallback, warnings) {
    if (raw === undefined || raw === null)
        return fallback;
    if (!isObject(raw)) {
        warnings.push(`"${fieldName}" was invalid (expected object, got ${typeof raw}) — using default.`);
        return fallback;
    }
    return raw;
}
// ─── Migration ────────────────────────────────────────────────────────────────
/**
 * Migrate data from an older schema version to the current one.
 * Add new cases here as the schema evolves — never remove old ones.
 */
function migrate(version, data) {
    let current = data;
    // Example: if (version < 2) { current = migrateV1ToV2(current); }
    void version; // suppress unused-var until first real migration is needed
    return current;
}
// ─── Export ───────────────────────────────────────────────────────────────────
exports.BackupService = {
    /**
     * Collect all entity data from storage, wrap it in a versioned envelope,
     * and trigger a browser file-download of the resulting JSON.
     */
    async exportData() {
        const [studySessions, goals, roadmap, notes, settings, projects, problems, mockInterviews, achievements,] = await Promise.all([
            dataProvider_1.dataProvider.get(storage_1.storageKeys.studySessions, []),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.goals, defaultGoal),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.roadmap, defaultRoadmap_1.defaultRoadmap),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.notes, []),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.settings, defaultSettings),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.projects, []),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.problems, []),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.mockInterviews, []),
            dataProvider_1.dataProvider.get(storage_1.storageKeys.achievements, []),
        ]);
        const envelope = {
            version: exports.CURRENT_SCHEMA_VERSION,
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
        anchor.download = `forge-backup-${new Date().toISOString().slice(0, 10)}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
    },
    // ─── Import ────────────────────────────────────────────────────────────────
    /**
     * Parse, validate, migrate, and restore a backup JSON string.
     * Returns { ok: true, warnings } or { ok: false, error }.
     * Nothing is written to storage if the top-level structure is invalid.
     */
    async importData(jsonString) {
        // 1. Parse
        let parsed;
        try {
            parsed = JSON.parse(jsonString);
        }
        catch {
            return { ok: false, error: "الملف غير صالح — لا يمكن قراءة JSON." };
        }
        // 2. Top-level structure check
        if (!isObject(parsed)) {
            return { ok: false, error: "الملف غير صالح — التنسيق غير معروف." };
        }
        if (typeof parsed.version !== "number") {
            return {
                ok: false,
                error: "الملف غير صالح — لا توجد حقل version. هل هذا ملف نسخ احتياطي Forge؟",
            };
        }
        if (!isObject(parsed.data)) {
            return {
                ok: false,
                error: "الملف غير صالح — حقل data مفقود أو تالف.",
            };
        }
        // 3. Migrate from older versions if necessary
        const migratedData = migrate(parsed.version, parsed.data);
        // 4. Field-level recovery with warnings
        const warnings = [];
        const d = migratedData;
        const studySessions = recoverArray(d.studySessions, "studySessions", [], warnings);
        const notes = recoverArray(d.notes, "notes", [], warnings);
        const projects = recoverArray(d.projects, "projects", [], warnings);
        const problems = recoverArray(d.problems, "problems", [], warnings);
        const mockInterviews = recoverArray(d.mockInterviews, "mockInterviews", [], warnings);
        const achievements = recoverArray(d.achievements, "achievements", [], warnings);
        const roadmap = recoverArray(d.roadmap, "roadmap", defaultRoadmap_1.defaultRoadmap, warnings);
        const goals = recoverObject(d.goals, "goals", defaultGoal, warnings);
        const settings = recoverObject(d.settings, "settings", defaultSettings, warnings);
        // 5. Write everything to storage
        await Promise.all([
            dataProvider_1.dataProvider.set(storage_1.storageKeys.studySessions, studySessions),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.goals, goals),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.roadmap, roadmap),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.notes, notes),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.settings, settings),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.projects, projects),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.problems, problems),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.mockInterviews, mockInterviews),
            dataProvider_1.dataProvider.set(storage_1.storageKeys.achievements, achievements),
        ]);
        return { ok: true, warnings };
    },
    // ─── Reset ────────────────────────────────────────────────────────────────
    /**
     * Remove every known storage key.  The caller is responsible for
     * confirming with the user before invoking this.
     */
    async resetData() {
        await Promise.all(Object.values(storage_1.storageKeys).map((key) => dataProvider_1.dataProvider.remove(key)));
    },
};
