"use client";

import { useEffect, useState } from "react";
import { useAIPrefs } from "@/hooks/useAIPrefs";
import { cn } from "@/lib/utils";

type Health =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "ok"; models: string[] }
  | { status: "error"; message: string };

export function AISettingsCard() {
  const { value: prefs, setValue: setPrefs, hydrated } = useAIPrefs();
  const [health, setHealth] = useState<Health>({ status: "idle" });

  async function check() {
    setHealth({ status: "checking" });
    try {
      const res = await fetch(
        `/api/ai/health?baseUrl=${encodeURIComponent(prefs.baseUrl)}`,
        { cache: "no-store" },
      );
      const data = (await res.json()) as {
        ok: boolean;
        models: string[];
        error?: string;
      };
      if (data.ok) setHealth({ status: "ok", models: data.models });
      else setHealth({ status: "error", message: data.error ?? "unreachable" });
    } catch (e) {
      setHealth({
        status: "error",
        message: e instanceof Error ? e.message : "request failed",
      });
    }
  }

  useEffect(() => {
    if (hydrated) check();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  return (
    <section className="rounded-xl border border-theme-hair bg-theme-surface p-5">
      <h2 className="mb-2 font-display text-lg font-semibold">AI agents (ollama)</h2>
      <p className="mb-4 max-w-xl text-sm text-theme-muted">
        cook&rsquo;d talks to a local{" "}
        <a
          href="https://ollama.com"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          ollama
        </a>{" "}
        daemon on your machine. nothing leaves your laptop.
      </p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-xs uppercase tracking-widest text-theme-subtle">
            base url
          </span>
          <input
            type="text"
            value={prefs.baseUrl}
            onChange={(e) => setPrefs({ ...prefs, baseUrl: e.target.value })}
            className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 font-mono text-xs outline-none focus:border-theme-text/40"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-xs uppercase tracking-widest text-theme-subtle">
            model
          </span>
          {health.status === "ok" && health.models.length > 0 ? (
            <select
              value={prefs.model}
              onChange={(e) => setPrefs({ ...prefs, model: e.target.value })}
              className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 font-mono text-xs outline-none"
            >
              {/* Include the current model even if not in the list, so we don't reset selections. */}
              {!health.models.includes(prefs.model) && (
                <option value={prefs.model}>{prefs.model} (not installed)</option>
              )}
              {health.models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={prefs.model}
              onChange={(e) => setPrefs({ ...prefs, model: e.target.value })}
              className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 font-mono text-xs outline-none focus:border-theme-text/40"
            />
          )}
        </label>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={check}
          className="rounded-lg border border-theme-hair px-3 py-1.5 text-xs hover:bg-theme-text/5"
        >
          check connection
        </button>
        <StatusBadge health={health} />
      </div>

      <label className="mt-6 flex items-start gap-3 rounded-lg bg-theme-text/5 p-3 text-sm">
        <input
          type="checkbox"
          checked={prefs.shareContext}
          onChange={(e) =>
            setPrefs({ ...prefs, shareContext: e.target.checked })
          }
          className="mt-0.5 h-4 w-4 rounded border-theme-hair"
        />
        <div>
          <p className="font-medium">share academic context with agents</p>
          <p className="text-xs text-theme-muted">
            attendance, marks, exams, and assignments are added to the system
            prompt so agents can give specific advice. turn off for generic Q&amp;A
            with no personal data.
          </p>
        </div>
      </label>
    </section>
  );
}

function StatusBadge({ health }: { health: Health }) {
  if (health.status === "idle")
    return <span className="text-xs text-theme-muted">not checked</span>;
  if (health.status === "checking")
    return (
      <span className="text-xs text-theme-muted animate-pulse">checking…</span>
    );
  if (health.status === "ok")
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-md bg-signal-safe/10 px-2 py-1 text-xs text-signal-safe",
        )}
      >
        connected · {health.models.length} model{health.models.length === 1 ? "" : "s"}
      </span>
    );
  return (
    <span className="rounded-md bg-signal-danger/10 px-2 py-1 text-xs text-signal-danger">
      {health.message}
    </span>
  );
}
