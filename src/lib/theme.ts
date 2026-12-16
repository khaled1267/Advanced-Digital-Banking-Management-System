"use client";

import { useSyncExternalStore } from "react";

export type AppTheme = "dark" | "light";

export const THEME_STORAGE_KEY = "northstar-dashboard-theme";

function getSystemTheme(): AppTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function getStoredTheme(): AppTheme | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

export function applyTheme(theme: AppTheme, persist = true): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.landingTheme = theme;
  root.style.colorScheme = theme;

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Keep the active in-session theme if storage is restricted.
    }
  }
}

function getThemeSnapshot(): AppTheme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerThemeSnapshot(): AppTheme {
  return "dark";
}

function subscribeToTheme(onChange: () => void): () => void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return () => {};
  }

  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-landing-theme"],
  });

  const handleStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) {
      const next =
        event.newValue === "light" || event.newValue === "dark"
          ? event.newValue
          : getSystemTheme();
      applyTheme(next, false);
      onChange();
    }
  };

  const colorQuery = window.matchMedia("(prefers-color-scheme: light)");
  const handleSystemChange = () => {
    if (!getStoredTheme()) {
      applyTheme(getSystemTheme(), false);
      onChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  colorQuery.addEventListener("change", handleSystemChange);

  return () => {
    observer.disconnect();
    window.removeEventListener("storage", handleStorage);
    colorQuery.removeEventListener("change", handleSystemChange);
  };
}

export function useAppTheme(): AppTheme {
  return useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
}

export function toggleAppTheme(currentTheme: AppTheme): AppTheme {
  const nextTheme: AppTheme = currentTheme === "dark" ? "light" : "dark";
  applyTheme(nextTheme, true);
  return nextTheme;
}
