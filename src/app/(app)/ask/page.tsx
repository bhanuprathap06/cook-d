"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { useAIPrefs } from "@/hooks/useAIPrefs";
import { Assignment } from "@/types";
import { AGENTS, AgentId } from "@/lib/agents";
import { ChatComposer } from "@/components/ChatComposer";
import { cn } from "@/lib/utils";
import { RotateCcw, Sparkles } from "@/components/icons";

interface HealthState {
  status: "unknown" | "ok" | "down";
  modelsAvailable: string[];
  modelInstalled: boolean;
  error?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ThreadStore {
  current: AgentId;
  threads: Record<AgentId, ChatMessage[]>;
}

const EMPTY: ThreadStore = {
  current: "tutor",
  threads: { tutor: [], planner: [], distiller: [], coach: [] },
};

export default function AskPage() {
  const { data } = useApp();
  const { value: prefs } = useAIPrefs();
  const assignmentsStore = useLocalStorage<Assignment[]>(
    STORAGE_KEYS.assignments,
    [],
  );
  const { value: store, setValue: setStore } = useLocalStorage<ThreadStore>(
    "cookd.aiThreads.v1",
    EMPTY,
  );
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState<HealthState>({
    status: "unknown",
    modelsAvailable: [],
    modelInstalled: false,
  });
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const agentId = store.current;
  const agent = AGENTS[agentId];
  const messages = store.threads[agentId] ?? [];

  // Probe Ollama on mount and whenever the prefs change.
  useEffect(() => {
    let cancelled = false;
    async function probe() {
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
        if (cancelled) return;
        if (!data.ok) {
          setHealth({
            status: "down",
            modelsAvailable: [],
            modelInstalled: false,
            error: data.error,
          });
        } else {
          setHealth({
            status: "ok",
            modelsAvailable: data.models,
            modelInstalled: data.models.includes(prefs.model),
          });
        }
      } catch (e) {
        if (cancelled) return;
        setHealth({
          status: "down",
          modelsAvailable: [],
          modelInstalled: false,
          error: e instanceof Error ? e.message : "request failed",
        });
      }
    }
    probe();
    return () => {
      cancelled = true;
    };
  }, [prefs.baseUrl, prefs.model]);

  function setAgent(id: AgentId) {
    setStore((s) => ({ ...s, current: id }));
  }

  function setMessages(updater: (m: ChatMessage[]) => ChatMessage[]) {
    setStore((s) => ({
      ...s,
      threads: { ...s.threads, [agentId]: updater(s.threads[agentId] ?? []) },
    }));
  }

  function clearThread() {
    setMessages(() => []);
  }

  async function send(text: string) {
    if (!text.trim() || busy) return;
    const userMsg: ChatMessage = { role: "user", content: text.trim() };
    setMessages((m) => [...m, userMsg, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    abortRef.current = new AbortController();

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId,
          messages: [...messages, userMsg],
          baseUrl: prefs.baseUrl,
          model: prefs.model,
          context: prefs.shareContext
            ? { data, assignments: assignmentsStore.value }
            : undefined,
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error(`request failed (${res.status})`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((m) => {
          const next = [...m];
          const last = next[next.length - 1];
          if (last && last.role === "assistant") {
            next[next.length - 1] = { ...last, content: last.content + chunk };
          }
          return next;
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "unknown error";
      setMessages((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        if (last && last.role === "assistant" && !last.content) {
          next[next.length - 1] = {
            role: "assistant",
            content: `⚠️ ${msg}`,
          };
        }
        return next;
      });
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="flex flex-col gap-4 pb-24">
      <header>
        <p className="text-xs uppercase tracking-widest text-theme-subtle">ai agents</p>
        <h1 className="font-display text-3xl font-bold">ask cook&rsquo;d</h1>
        <p className="mt-1 text-sm text-theme-muted">
          runs locally on your machine via{" "}
          <span className="font-mono text-xs">{prefs.model}</span> on{" "}
          <span className="font-mono text-xs">{prefs.baseUrl}</span>.
        </p>
      </header>

      <SetupBanner health={health} model={prefs.model} />

      {/* Agent picker */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {Object.values(AGENTS).map((a) => {
          const active = a.id === agentId;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setAgent(a.id)}
              className={cn(
                "rounded-xl border p-3 text-left transition-colors",
                active
                  ? "border-theme-text bg-theme-text text-theme-bg"
                  : "border-theme-hair bg-theme-surface hover:border-theme-text/40",
              )}
            >
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span>{a.emoji}</span>
                {a.name}
              </div>
              <p
                className={cn(
                  "mt-1 text-xs",
                  active ? "text-theme-bg/70" : "text-theme-muted",
                )}
              >
                {a.blurb}
              </p>
            </button>
          );
        })}
      </div>

      {/* Conversation */}
      <div
        ref={scrollRef}
        className="min-h-[40vh] flex-1 overflow-y-auto rounded-xl border border-theme-hair bg-theme-surface p-5"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-start gap-3 text-sm">
            <div className="flex items-center gap-2 text-theme-muted">
              <Sparkles className="h-4 w-4" />
              try one of these starters
            </div>
            {agent.starters.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 text-left text-sm transition-colors hover:border-theme-text/40 hover:bg-theme-text/5"
              >
                {s}
              </button>
            ))}
          </div>
        ) : (
          <ul className="flex flex-col gap-4">
            {messages.map((m, i) => (
              <li
                key={i}
                className={cn(
                  "max-w-[88%] rounded-xl px-4 py-3 text-sm whitespace-pre-wrap",
                  m.role === "user"
                    ? "ml-auto bg-theme-text text-theme-bg"
                    : "mr-auto bg-theme-text/5",
                )}
              >
                {m.content || (busy ? "…" : "")}
              </li>
            ))}
          </ul>
        )}
      </div>

      <ChatComposer
        value={input}
        onChange={setInput}
        onSubmit={() => send(input)}
        disabled={busy || health.status === "down"}
        placeholder={
          health.status === "down"
            ? "ollama is offline — start it to chat"
            : `message ${agent.name}…`
        }
      />

      {messages.length > 0 && (
        <button
          type="button"
          onClick={clearThread}
          className="inline-flex w-fit items-center gap-2 self-end text-xs text-theme-muted hover:text-theme-text"
        >
          <RotateCcw className="h-3.5 w-3.5" /> clear conversation
        </button>
      )}
    </div>
  );
}

function SetupBanner({
  health,
  model,
}: {
  health: HealthState;
  model: string;
}) {
  if (health.status === "unknown") return null;
  if (health.status === "ok" && health.modelInstalled) return null;

  if (health.status === "down") {
    return (
      <div className="rounded-xl border border-signal-warn/40 bg-signal-warn/10 p-4 text-sm">
        <p className="font-semibold text-signal-warn">
          ollama isn&rsquo;t running
        </p>
        <p className="mt-1 text-theme-muted">
          the agents need a local ollama daemon. install it from{" "}
          <a
            href="https://ollama.com"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            ollama.com
          </a>
          , then in a terminal:
        </p>
        <pre className="mt-2 overflow-x-auto rounded-md bg-theme-text/5 p-3 font-mono text-xs">
{`ollama pull ${model}
ollama serve`}
        </pre>
        <p className="mt-2 text-xs text-theme-muted">
          this page polls every time you visit — once ollama is up, the banner
          disappears.{" "}
          <Link href="/settings" className="underline underline-offset-2">
            change url or model
          </Link>
        </p>
      </div>
    );
  }

  // ok but model not installed
  return (
    <div className="rounded-xl border border-signal-info/40 bg-signal-info/10 p-4 text-sm">
      <p className="font-semibold text-signal-info">
        connected, but model &ldquo;{model}&rdquo; isn&rsquo;t installed
      </p>
      <p className="mt-1 text-theme-muted">
        pull it with this command, or pick one of the installed models in{" "}
        <Link href="/settings" className="underline underline-offset-2">
          settings
        </Link>
        :
      </p>
      <pre className="mt-2 overflow-x-auto rounded-md bg-theme-text/5 p-3 font-mono text-xs">
{`ollama pull ${model}`}
      </pre>
      {health.modelsAvailable.length > 0 && (
        <p className="mt-2 text-xs text-theme-muted">
          installed: {health.modelsAvailable.join(", ")}
        </p>
      )}
    </div>
  );
}
