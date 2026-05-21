"use client";

import type { ReactNode } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { useEffect } from "react";

function ThemeInitializer({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("ecogrid_theme");
      if (stored) setTheme(stored);
    } catch (e) {
      // ignore
    }
  }, [setTheme]);

  return <>{children}</>;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="ecogrid_theme">
      <ThemeInitializer>{children}</ThemeInitializer>
    </ThemeProvider>
  );
}
