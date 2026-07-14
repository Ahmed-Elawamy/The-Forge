"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dataProvider = exports.LocalStorageProvider = void 0;
const appEvents_1 = require("@/lib/services/appEvents");
function isBrowser() {
    return typeof window !== "undefined";
}
class LocalStorageProvider {
    constructor(namespace = "forge") {
        this.legacyNamespace = "engineeros";
        this.namespace = namespace;
    }
    fullKey(key, namespace = this.namespace) {
        return `${namespace}:${key}`;
    }
    getStorageKeys(key) {
        if (this.namespace === this.legacyNamespace) {
            return [this.fullKey(key)];
        }
        return [this.fullKey(key), this.fullKey(key, this.legacyNamespace)];
    }
    async get(key, fallback) {
        if (!isBrowser())
            return fallback;
        try {
            for (const storageKey of this.getStorageKeys(key)) {
                const raw = window.localStorage.getItem(storageKey);
                if (raw === null)
                    continue;
                const parsed = JSON.parse(raw);
                // Structural recovery: if we expected an array but got something else,
                // or expected an object but got an array, fall back to the default.
                // This prevents partial corruption from silently poisoning the app.
                if (Array.isArray(fallback) && !Array.isArray(parsed))
                    continue;
                if (typeof fallback === "object" &&
                    fallback !== null &&
                    !Array.isArray(fallback) &&
                    (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))) {
                    continue;
                }
                return parsed;
            }
            return fallback;
        }
        catch {
            // JSON.parse failure - return safe default
            return fallback;
        }
    }
    async set(key, value, options) {
        if (!isBrowser())
            return;
        try {
            for (const storageKey of this.getStorageKeys(key)) {
                window.localStorage.setItem(storageKey, JSON.stringify(value));
            }
            (0, appEvents_1.emitStorageChanged)(key, options?.sourceId);
        }
        catch {
            // Storage can fail (quota, private mode) - fail silently, UI keeps
            // working from in-memory state until the next successful write.
        }
    }
    async remove(key, options) {
        if (!isBrowser())
            return;
        window.localStorage.removeItem(this.fullKey(key));
        (0, appEvents_1.emitStorageChanged)(key, options?.sourceId);
    }
}
exports.LocalStorageProvider = LocalStorageProvider;
/**
 * The active provider for the whole app. Swap this single line for an
 * ApiDataProvider (or a hybrid that reads local-first, syncs remote)
 * once a backend exists - nothing else in the codebase changes.
 */
exports.dataProvider = new LocalStorageProvider();
