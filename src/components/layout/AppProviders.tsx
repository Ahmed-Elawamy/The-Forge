"use client";

import { useEffect, useState } from "react";
import { FloatingPomodoroWidget } from "@/components/layout/FloatingPomodoroWidget";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      {children}
      {mounted && <FloatingPomodoroWidget />}
    </>
  );
}
