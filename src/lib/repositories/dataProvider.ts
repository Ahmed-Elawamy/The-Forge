/**
 * DataProvider is the single seam between "where EngineerOS data lives"
 * and "how features read/write it".
 *
 * Today `LocalStorageProvider` is the only implementation, and every
 * feature (dashboard, roadmap, today, and future ones like DSA or
 * Interview Prep) talks to it through this interface — never to
 * `window.localStorage` directly. When a real backend arrives, add
 * `ApiDataProvider implements DataProvider` and flip one export in
 * `index.ts`. No feature code changes.
 */
export interface DataProvider {
  get<T>(key: string, fallback: T): Promise<T>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
}

const isBrowser = typeof window !== "undefined";

export class LocalStorageProvider implements DataProvider {
  private namespace: string;

  constructor(namespace = "engineeros") {
    this.namespace = namespace;
  }

  private fullKey(key: string) {
    return `${this.namespace}:${key}`;
  }

  async get<T>(key: string, fallback: T): Promise<T> {
    if (!isBrowser) return fallback;
    try {
      const raw = window.localStorage.getItem(this.fullKey(key));
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw) as unknown;

      // Structural recovery: if we expected an array but got something else,
      // or expected an object but got an array, fall back to the default.
      // This prevents partial corruption from silently poisoning the app.
      if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
      if (
        typeof fallback === "object" &&
        fallback !== null &&
        !Array.isArray(fallback) &&
        (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
      ) {
        return fallback;
      }

      return parsed as T;
    } catch {
      // JSON.parse failure — return safe default
      return fallback;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    if (!isBrowser) return;
    try {
      window.localStorage.setItem(this.fullKey(key), JSON.stringify(value));
    } catch {
      // Storage can fail (quota, private mode) — fail silently, UI keeps
      // working from in-memory state until the next successful write.
    }
  }

  async remove(key: string): Promise<void> {
    if (!isBrowser) return;
    window.localStorage.removeItem(this.fullKey(key));
  }
}

/**
 * The active provider for the whole app. Swap this single line for an
 * ApiDataProvider (or a hybrid that reads local-first, syncs remote)
 * once a backend exists — nothing else in the codebase changes.
 */
export const dataProvider: DataProvider = new LocalStorageProvider();
