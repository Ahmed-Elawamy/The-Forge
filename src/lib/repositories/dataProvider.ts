import { emitStorageChanged } from "@/lib/services/appEvents";

/**
 * DataProvider is the single seam between "where Forge data lives"
 * and "how features read/write it".
 *
 * Today `LocalStorageProvider` is the only implementation, and every
 * feature (dashboard, roadmap, today, and future ones like DSA or
 * Interview Prep) talks to it through this interface - never to
 * `window.localStorage` directly. When a real backend arrives, add
 * `ApiDataProvider implements DataProvider` and flip one export in
 * `index.ts`. No feature code changes.
 */
export interface DataProvider {
  get<T>(key: string, fallback: T): Promise<T>;
  set<T>(key: string, value: T, options?: { sourceId?: string }): Promise<void>;
  remove(key: string, options?: { sourceId?: string }): Promise<void>;
}

function isBrowser() {
  return typeof window !== "undefined";
}

export class LocalStorageProvider implements DataProvider {
  private namespace: string;
  private legacyNamespace = "engineeros";

  constructor(namespace = "forge") {
    this.namespace = namespace;
  }

  private fullKey(key: string, namespace: string = this.namespace) {
    return `${namespace}:${key}`;
  }

  private getStorageKeys(key: string): string[] {
    if (this.namespace === this.legacyNamespace) {
      return [this.fullKey(key)];
    }

    return [this.fullKey(key), this.fullKey(key, this.legacyNamespace)];
  }

  async get<T>(key: string, fallback: T): Promise<T> {
    if (!isBrowser()) return fallback;
    try {
      for (const storageKey of this.getStorageKeys(key)) {
        const raw = window.localStorage.getItem(storageKey);
        if (raw === null) continue;

        const parsed = JSON.parse(raw) as unknown;

        // Structural recovery: if we expected an array but got something else,
        // or expected an object but got an array, fall back to the default.
        // This prevents partial corruption from silently poisoning the app.
        if (Array.isArray(fallback) && !Array.isArray(parsed)) continue;
        if (
          typeof fallback === "object" &&
          fallback !== null &&
          !Array.isArray(fallback) &&
          (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
        ) {
          continue;
        }

        return parsed as T;
      }

      return fallback;
    } catch {
      // JSON.parse failure - return safe default
      return fallback;
    }
  }

  async set<T>(key: string, value: T, options?: { sourceId?: string }): Promise<void> {
    if (!isBrowser()) return;
    try {
      for (const storageKey of this.getStorageKeys(key)) {
        window.localStorage.setItem(storageKey, JSON.stringify(value));
      }
      emitStorageChanged(key, options?.sourceId);
    } catch {
      // Storage can fail (quota, private mode) - fail silently, UI keeps
      // working from in-memory state until the next successful write.
    }
  }

  async remove(key: string, options?: { sourceId?: string }): Promise<void> {
    if (!isBrowser()) return;
    window.localStorage.removeItem(this.fullKey(key));
    emitStorageChanged(key, options?.sourceId);
  }
}

/**
 * The active provider for the whole app. Swap this single line for an
 * ApiDataProvider (or a hybrid that reads local-first, syncs remote)
 * once a backend exists - nothing else in the codebase changes.
 */
export const dataProvider: DataProvider = new LocalStorageProvider();
