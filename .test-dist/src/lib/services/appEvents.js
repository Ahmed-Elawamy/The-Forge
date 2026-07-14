"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.STORAGE_CHANGED_EVENT = void 0;
exports.emitStorageChanged = emitStorageChanged;
exports.subscribeStorageChanged = subscribeStorageChanged;
exports.STORAGE_CHANGED_EVENT = "forge:storage-changed";
const STORAGE_NAMESPACE_PREFIXES = ["forge:", "engineeros:"];
function emitStorageChanged(key, sourceId) {
    if (typeof window === "undefined")
        return;
    window.dispatchEvent(new CustomEvent(exports.STORAGE_CHANGED_EVENT, { detail: { key, sourceId } }));
}
function subscribeStorageChanged(listener) {
    if (typeof window === "undefined")
        return () => { };
    const handleCustomEvent = (event) => {
        const custom = event;
        if (custom.detail?.key) {
            listener(custom.detail);
        }
    };
    const handleStorageEvent = (event) => {
        if (!event.key)
            return;
        if (!STORAGE_NAMESPACE_PREFIXES.some((prefix) => event.key?.startsWith(prefix)))
            return;
        listener({ key: event.key });
    };
    window.addEventListener(exports.STORAGE_CHANGED_EVENT, handleCustomEvent);
    window.addEventListener("storage", handleStorageEvent);
    return () => {
        window.removeEventListener(exports.STORAGE_CHANGED_EVENT, handleCustomEvent);
        window.removeEventListener("storage", handleStorageEvent);
    };
}
