export const STORAGE_CHANGED_EVENT = "forge:storage-changed";
const STORAGE_NAMESPACE_PREFIXES = ["forge:", "engineeros:"];

export interface StorageChangedDetail {
  key: string;
  sourceId?: string;
}

export function emitStorageChanged(key: string, sourceId?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<StorageChangedDetail>(STORAGE_CHANGED_EVENT, { detail: { key, sourceId } }));
}

export function subscribeStorageChanged(listener: (detail: StorageChangedDetail) => void) {
  if (typeof window === "undefined") return () => {};

  const handleCustomEvent = (event: Event) => {
    const custom = event as CustomEvent<StorageChangedDetail>;
    if (custom.detail?.key) {
      listener(custom.detail);
    }
  };

  const handleStorageEvent = (event: StorageEvent) => {
    if (!event.key) return;
    if (!STORAGE_NAMESPACE_PREFIXES.some((prefix) => event.key?.startsWith(prefix))) return;
    listener({ key: event.key });
  };

  window.addEventListener(STORAGE_CHANGED_EVENT, handleCustomEvent);
  window.addEventListener("storage", handleStorageEvent);

  return () => {
    window.removeEventListener(STORAGE_CHANGED_EVENT, handleCustomEvent);
    window.removeEventListener("storage", handleStorageEvent);
  };
}
