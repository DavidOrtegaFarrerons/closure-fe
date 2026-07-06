import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Appearance } from "../types";

const STORAGE_KEY = "closure.appearance";

interface ThemeContextValue {
  appearance: Appearance;
  resolved: "dark" | "light";
  setAppearance: (a: Appearance) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveTheme(appearance: Appearance): "dark" | "light" {
  if (appearance === "system") {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return appearance;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearanceState] = useState<Appearance>(
    () => (localStorage.getItem(STORAGE_KEY) as Appearance | null) ?? "system"
  );
  const [resolved, setResolved] = useState<"dark" | "light">(() => resolveTheme(appearance));

  useEffect(() => {
    const apply = () => {
      const r = resolveTheme(appearance);
      setResolved(r);
      document.documentElement.setAttribute("data-theme", r);
    };
    apply();
    if (appearance === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: light)");
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }
  }, [appearance]);

  const setAppearance = (a: Appearance) => {
    localStorage.setItem(STORAGE_KEY, a);
    setAppearanceState(a);
  };

  const value = useMemo(() => ({ appearance, resolved, setAppearance }), [appearance, resolved]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
