import { useCallback, useEffect, useState } from "react";
import { DEFAULT_THEME, PALETTES } from "./palettes";

const STORAGE_KEY = "3dmin.theme";

export type ThemeState = {
  theme: string;
  setTheme(id: string): void;
};

function isValidTheme(id: string): boolean {
  return PALETTES.some((palette) => palette.id === id);
}

function readSavedTheme(): string {
  try {
    if (typeof localStorage === "undefined") return DEFAULT_THEME;
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved !== null && isValidTheme(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function applyTheme(theme: string): void {
  if (typeof document === "undefined") return;
  const id = isValidTheme(theme) ? theme : DEFAULT_THEME;
  const root = document.documentElement;
  root.dataset.theme = id;
  const palette = PALETTES.find((entry) => entry.id === id);
  if (!palette) return;
  for (const [name, value] of Object.entries(palette.vars)) {
    root.style.setProperty(name, value);
  }
}

function persistTheme(theme: string): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage errors are swallowed: theme still applies in-memory.
  }
}

export function useTheme(): ThemeState {
  const [theme, setThemeState] = useState<string>(readSavedTheme);

  useEffect(() => {
    applyTheme(theme);
    persistTheme(theme);
  }, [theme]);

  const setTheme = useCallback((id: string): void => {
    setThemeState(isValidTheme(id) ? id : DEFAULT_THEME);
  }, []);

  return { theme, setTheme };
}
