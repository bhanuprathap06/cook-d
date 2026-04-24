"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { THEMES, THEME_META } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";
import { useSmartNotifications } from "@/hooks/useSmartNotifications";
import { AISettingsCard } from "@/components/AISettingsCard";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { permission, requestPermission } = useSmartNotifications();

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header>
        <p className="text-xs uppercase tracking-widest text-theme-subtle">settings</p>
        <h1 className="font-display text-3xl font-bold">make it yours</h1>
      </header>

      <section className="rounded-xl border border-theme-hair bg-theme-surface p-5">
        <h2 className="mb-4 font-display text-lg font-semibold">theme</h2>
        {!mounted ? (
          <div className="h-32" />
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {THEMES.map((t) => {
              const meta = THEME_META[t];
              const active = theme === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={cn(
                    "flex flex-col overflow-hidden rounded-xl border text-left transition-all",
                    active
                      ? "border-theme-text shadow-[0_0_0_2px_var(--theme-text)]"
                      : "border-theme-hair hover:border-theme-text/40",
                  )}
                >
                  <div
                    className="h-20 w-full"
                    style={{
                      background: `linear-gradient(135deg, ${meta.preview[0]} 55%, ${meta.preview[1]} 55%)`,
                    }}
                  />
                  <div className="p-3">
                    <p className="text-sm font-medium">{meta.label}</p>
                    <p className="text-xs text-theme-muted">{meta.mood}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <AISettingsCard />

      <section className="rounded-xl border border-theme-hair bg-theme-surface p-5">
        <h2 className="mb-2 font-display text-lg font-semibold">
          smart notifications
        </h2>
        <p className="mb-4 max-w-xl text-sm text-theme-muted">
          cook&rsquo;d will nudge you when attendance drops into danger, when an exam
          is within 48 hours, or when an assignment is due the next day. all
          checks run locally on your device.
        </p>
        {permission === "granted" ? (
          <p className="inline-flex items-center gap-2 rounded-lg bg-signal-safe/10 px-3 py-1.5 text-sm text-signal-safe">
            notifications enabled
          </p>
        ) : permission === "denied" ? (
          <p className="inline-flex items-center gap-2 rounded-lg bg-signal-danger/10 px-3 py-1.5 text-sm text-signal-danger">
            blocked in browser settings — re-enable from your site permissions
          </p>
        ) : (
          <button
            type="button"
            onClick={requestPermission}
            className="rounded-lg bg-theme-text px-4 py-2 text-sm font-medium text-theme-bg"
          >
            enable notifications
          </button>
        )}
      </section>

      <section className="rounded-xl border border-theme-hair bg-theme-surface p-5">
        <h2 className="mb-2 font-display text-lg font-semibold">about</h2>
        <p className="text-sm text-theme-muted">
          cook&rsquo;d v0.1 — built for students, by a student. takes ratio&rsquo;d
          as inspiration and rebuilds with a fresher design and new tools:
          assignments, focus timer, and GPA what-if.
        </p>
      </section>
    </div>
  );
}
