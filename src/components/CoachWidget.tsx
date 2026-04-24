"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { useAIPrefs } from "@/hooks/useAIPrefs";
import { Assignment } from "@/types";
import { RotateCcw, Sparkles, ChevronRight } from "@/components/icons";
import { cn } from "@/lib/utils";

interface CachedBlurb {
  date: string;        // ISO date for cache invalidation
  text: string;
  model: string;
}

export function CoachWidget() {
  const { data } = useApp();
  const { value: prefs, hydrated: prefsReady } = useAIPrefs();
  const assignmentsStore = useLocalStorage<Assignment[]>(
    STORAGE_KEYS.assignments,
    [],
  );
  const cacheStore = useLocalStorage<CachedBlurb | null>(
    "cookd.coachCache.v1",
    null,
  );
  const [streaming, setStreaming] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fetchedRef = useRef(false);

  const today = new Date().toISOString().slice(0, 10);
  const cached = cacheStore.value;
  const isFresh =
    cached?.date === today && cached?.model === prefs.model && !!cached?.text;

  const refresh = useCallback(async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    setStreaming("");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: "coach",
          messages: [{ role: "user", content: "what should I focus on today?" }],
          baseUrl: prefs.baseUrl,
          model: prefs.model,
          context: { data, assignments: assignmentsStore.value },
        }),
      });
      if (!res.ok || !res.body) throw new Error(`request failed (${res.status})`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        acc += chunk;
        setStreaming(acc);
      }
      // Don't cache error responses (they start with our ⚠️ marker).
      if (acc.trim().startsWith("⚠️")) {
        setError(acc.replace(/^[\s⚠️]+/, "").trim());
        setStreaming("");
      } else {
        cacheStore.setValue({ date: today, text: acc, model: prefs.model });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "ollama unreachable");
    } finally {
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busy, prefs, data, assignmentsStore.value, today]);

  // Auto-fetch once per day on mount.
  useEffect(() => {
    if (!prefsReady || fetchedRef.current) return;
    fetchedRef.current = true;
    if (!isFresh) refresh();
  }, [prefsReady, isFresh, refresh]);

  const text = streaming || cached?.text || "";

  return (
    <div className="rounded-xl border border-theme-hair bg-theme-surface p-5">
      <header className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-signal-focus/10 p-1.5 text-signal-focus">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="text-xs uppercase tracking-widest text-theme-subtle">
            daily coach
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          className={cn(
            "rounded-md p-1.5 text-theme-muted hover:text-theme-text",
            busy && "animate-pulse",
          )}
          aria-label="refresh coach blurb"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </header>

      {!text && busy && (
        <p className="text-sm text-theme-muted">thinking…</p>
      )}
      {!text && !busy && error && (
        <div className="space-y-2">
          <p className="text-sm text-signal-warn">{error}</p>
          <p className="text-xs text-theme-muted">
            install{" "}
            <a
              href="https://ollama.com"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2"
            >
              ollama
            </a>
            , then run <code className="font-mono">ollama serve</code> and click
            refresh — or visit{" "}
            <Link
              href="/settings"
              className="underline underline-offset-2"
            >
              settings
            </Link>{" "}
            to point at a different daemon.
          </p>
        </div>
      )}
      {text && (
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
      )}

      <Link
        href="/ask"
        className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-theme-muted hover:text-theme-text"
      >
        chat with all agents <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
