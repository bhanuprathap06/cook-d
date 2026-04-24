"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Offline-first persistence hook. Reads and writes JSON to localStorage,
 * with SSR-safe initialization and cross-tab sync via the `storage` event.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore parse errors */
    }
    setHydrated(true);
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage quota errors, etc. */
    }
  }, [key, value, hydrated]);

  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key !== key || e.newValue == null) return;
      try {
        setValue(JSON.parse(e.newValue) as T);
      } catch {
        /* ignore */
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const reset = useCallback(() => setValue(initial), [initial]);

  return { value, setValue, hydrated, reset };
}

export const STORAGE_KEYS = {
  assignments: "cookd.assignments.v1",
  pomodoro: "cookd.pomodoro.v1",
  gpaScenarios: "cookd.gpaScenarios.v1",
  preferences: "cookd.preferences.v1",
} as const;
