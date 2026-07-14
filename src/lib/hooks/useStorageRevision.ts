"use client";

import { useEffect, useState } from "react";
import { subscribeStorageChanged } from "@/lib/services/appEvents";

export function useStorageRevision(keys: string[] = []) {
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const normalized = keys.length > 0 ? new Set(keys) : null;

    return subscribeStorageChanged(({ key }) => {
      if (normalized && !normalized.has(key)) return;
      setRevision((value) => value + 1);
    });
  }, [keys.join("|")]);

  return revision;
}
