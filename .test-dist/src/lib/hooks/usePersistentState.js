"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePersistentState = usePersistentState;
const react_1 = require("react");
const dataProvider_1 = require("@/lib/repositories/dataProvider");
/**
 * Persisted state backed by `dataProvider` (localStorage today, a real
 * API later). Behaves like `useState`, but hydrates from storage on
 * mount and writes back on every change after hydration.
 *
 * Hydration is intentionally async-safe: the component renders with
 * `initialValue` first (so server and first client paint match), then
 * swaps in the persisted value, then `isHydrated` flips to true.
 */
function usePersistentState(key, initialValue) {
    const [value, setValue] = (0, react_1.useState)(initialValue);
    const [isHydrated, setIsHydrated] = (0, react_1.useState)(false);
    const hasHydrated = (0, react_1.useRef)(false);
    (0, react_1.useEffect)(() => {
        let cancelled = false;
        dataProvider_1.dataProvider.get(key, initialValue).then((stored) => {
            if (!cancelled) {
                setValue(stored);
                hasHydrated.current = true;
                setIsHydrated(true);
            }
        });
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key]);
    (0, react_1.useEffect)(() => {
        if (!hasHydrated.current)
            return;
        dataProvider_1.dataProvider.set(key, value);
    }, [key, value]);
    return { value, setValue, isHydrated };
}
