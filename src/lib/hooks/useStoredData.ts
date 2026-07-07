"use client";

import { useEffect, useState } from "react";

export function useStoredData<T>(load: () => Promise<T>, fallback: T) {
  const [data, setData] = useState<T>(fallback);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    load().then((stored) => {
      if (!cancelled) {
        setData(stored);
        setIsHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  return { data, setData, isHydrated } as const;
}
