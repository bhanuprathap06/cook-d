"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

export const THEMES = [
  "minimalist-light",
  "minimalist-dark",
  "brutalist",
  "gojo",
  "matcha",
] as const;

export type ThemeId = (typeof THEMES)[number];

export const THEME_META: Record<
  ThemeId,
  { label: string; mood: string; preview: [string, string] }
> = {
  "minimalist-light": {
    label: "minimalist / light",
    mood: "clean & focused",
    preview: ["#fafafa", "#0a0a0a"],
  },
  "minimalist-dark": {
    label: "minimalist / dark",
    mood: "late-night study",
    preview: ["#0a0a0a", "#a3e635"],
  },
  brutalist: {
    label: "brutalist",
    mood: "loud & unapologetic",
    preview: ["#050505", "#ceff1c"],
  },
  gojo: {
    label: "gojo",
    mood: "limitless",
    preview: ["#00001a", "#00ffff"],
  },
  matcha: {
    label: "matcha",
    mood: "warm & calm",
    preview: ["#f4f1e8", "#4a7c59"],
  },
};

export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="data-theme"
      defaultTheme="minimalist-light"
      themes={[...THEMES]}
      enableSystem={false}
      disableTransitionOnChange
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
