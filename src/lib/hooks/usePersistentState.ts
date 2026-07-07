"use client";

import { useEffect, useRef, useState } from "react";
import { dataProvider } from "@/lib/repositories/dataProvider";

/**
 * Persisted state backed by `dataProvider` (localStorage today, a real
 * API later). Behaves like `useState`, but hydrates from storage on
 * mount and writes back on every change after hydration.
 *
 * Hydration is intentionally async-safe: the component renders with
 * `initialValue` first (so server and first client paint match), then
 * swaps in the persisted value, then `isHydrated` flips to true.
 */
export function usePersistentState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [isHydrated, setIsHydrated] = useState(false);
  const hasHydrated = useRef(false);

  useEffect(() => {
    let cancelled = false;
    dataProvider.get<T>(key, initialValue).then((stored) => {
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

  useEffect(() => {
    if (!hasHydrated.current) return;
    dataProvider.set(key, value);
  }, [key, value]);

  return { value, setValue, isHydrated } as const;
}
