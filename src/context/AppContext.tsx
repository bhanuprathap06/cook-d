"use client";

import { createContext, useContext, useMemo, ReactNode } from "react";
import { AcademiaData } from "@/types";
import { MOCK_DATA } from "@/data/mock";

interface AppState {
  data: AcademiaData;
  courseByCode: (code: string) => string;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const value = useMemo<AppState>(() => {
    const map = new Map(MOCK_DATA.courses.map((c) => [c.code, c.title]));
    return {
      data: MOCK_DATA,
      courseByCode: (code: string) => map.get(code) ?? code,
    };
  }, []);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
