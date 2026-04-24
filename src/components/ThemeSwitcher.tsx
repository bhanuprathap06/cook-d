"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { THEMES, THEME_META } from "./ThemeProvider";
import { cn } from "@/lib/utils";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-8 w-40" />;

  return (
    <div className="flex items-center gap-1">
      {THEMES.map((t) => {
        const meta = THEME_META[t];
        const active = theme === t;
        return (
          <button
            key={t}
            type="button"
            onClick={() => setTheme(t)}
            title={meta.label}
            aria-label={meta.label}
            className={cn(
              "h-6 w-6 rounded-full border transition-all",
              active
                ? "scale-110 border-theme-text"
                : "border-theme-hair hover:scale-105",
            )}
            style={{
              background: `linear-gradient(135deg, ${meta.preview[0]} 50%, ${meta.preview[1]} 50%)`,
            }}
          />
        );
      })}
    </div>
  );
}
