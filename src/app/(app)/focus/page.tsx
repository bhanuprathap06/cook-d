"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { PomodoroSession } from "@/types";
import { cn } from "@/lib/utils";
import { Play, Pause, RotateCcw, Flame } from "@/components/icons";

const FOCUS_MIN = 25;
const BREAK_MIN = 5;

type Phase = "focus" | "break";

export default function FocusPage() {
  const { data, courseByCode } = useApp();
  const { value: sessions, setValue: setSessions } = useLocalStorage<
    PomodoroSession[]
  >(STORAGE_KEYS.pomodoro, []);

  const [courseCode, setCourseCode] = useState(data.courses[0]?.code ?? "");
  const [phase, setPhase] = useState<Phase>("focus");
  const [remaining, setRemaining] = useState(FOCUS_MIN * 60);
  const [running, setRunning] = useState(false);
  const sessionIdRef = useRef<string | null>(null);

  // Tick.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(id);
          finishPhase();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function start() {
    if (phase === "focus" && !sessionIdRef.current) {
      const id = crypto.randomUUID();
      sessionIdRef.current = id;
      setSessions((s) => [
        ...s,
        {
          id,
          courseCode,
          focusMinutes: FOCUS_MIN,
          breakMinutes: BREAK_MIN,
          startedAt: new Date().toISOString(),
          completed: false,
        },
      ]);
    }
    setRunning(true);
  }

  function pause() {
    setRunning(false);
  }

  function reset() {
    setRunning(false);
    setPhase("focus");
    setRemaining(FOCUS_MIN * 60);
    sessionIdRef.current = null;
  }

  function finishPhase() {
    if (phase === "focus") {
      if (sessionIdRef.current) {
        const id = sessionIdRef.current;
        setSessions((s) =>
          s.map((x) =>
            x.id === id
              ? { ...x, completed: true, completedAt: new Date().toISOString() }
              : x,
          ),
        );
        sessionIdRef.current = null;
      }
      setPhase("break");
      setRemaining(BREAK_MIN * 60);
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          new Notification("focus done — take a break", {
            body: `5 minutes of rest, then we go again.`,
          });
        }
      }
    } else {
      setPhase("focus");
      setRemaining(FOCUS_MIN * 60);
    }
    setRunning(false);
  }

  const mm = Math.floor(remaining / 60)
    .toString()
    .padStart(2, "0");
  const ss = (remaining % 60).toString().padStart(2, "0");

  const totalSeconds = phase === "focus" ? FOCUS_MIN * 60 : BREAK_MIN * 60;
  const progress = 1 - remaining / totalSeconds;

  const { completedToday, streakDays, totalMinutes } = useMemo(
    () => computeStats(sessions),
    [sessions],
  );

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header>
        <p className="text-xs uppercase tracking-widest text-theme-subtle">focus</p>
        <h1 className="font-display text-3xl font-bold">lock in, {phaseLabel(phase)}</h1>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-theme-hair bg-theme-surface p-8 md:col-span-2">
          <div className="flex flex-col items-center">
            <div className="relative mb-4 flex h-64 w-64 items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="none"
                  className="text-theme-text/10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                  className={cn(
                    phase === "focus" ? "text-signal-focus" : "text-signal-safe",
                  )}
                  style={{
                    strokeDasharray: `${Math.PI * 2 * 46}`,
                    strokeDashoffset: `${Math.PI * 2 * 46 * (1 - progress)}`,
                    transition: "stroke-dashoffset 0.5s linear",
                  }}
                />
              </svg>
              <div className="text-center">
                <p className="font-display text-6xl font-bold tracking-tight tabular-nums">
                  {mm}
                  <span className="text-theme-muted">:</span>
                  {ss}
                </p>
                <p className="mt-2 text-xs uppercase tracking-widest text-theme-subtle">
                  {phase}
                </p>
              </div>
            </div>

            <div className="mb-4 flex items-center gap-2">
              <span className="text-xs text-theme-muted">studying</span>
              <select
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                disabled={running}
                className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-1.5 text-sm outline-none disabled:opacity-60"
              >
                {data.courses.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              {running ? (
                <button
                  type="button"
                  onClick={pause}
                  className="inline-flex items-center gap-2 rounded-lg border border-theme-hair bg-theme-surface px-5 py-2.5 text-sm font-medium"
                >
                  <Pause className="h-4 w-4" /> pause
                </button>
              ) : (
                <button
                  type="button"
                  onClick={start}
                  className="inline-flex items-center gap-2 rounded-lg bg-theme-text px-5 py-2.5 text-sm font-medium text-theme-bg"
                >
                  <Play className="h-4 w-4" /> {remaining === totalSeconds ? "start" : "resume"}
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-lg border border-theme-hair px-4 py-2.5 text-sm font-medium text-theme-muted"
              >
                <RotateCcw className="h-4 w-4" /> reset
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-theme-hair bg-theme-surface p-5">
          <p className="text-xs uppercase tracking-widest text-theme-subtle">streak</p>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="font-display text-4xl font-bold">{streakDays}</p>
            <Flame className="h-5 w-5 text-signal-warn" />
          </div>
          <p className="mt-1 text-xs text-theme-muted">days in a row</p>

          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs uppercase tracking-widest text-theme-subtle">today</p>
              <p className="mt-1 font-display text-xl font-semibold">{completedToday}</p>
              <p className="text-xs text-theme-muted">sessions</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-theme-subtle">total</p>
              <p className="mt-1 font-display text-xl font-semibold">
                {Math.round(totalMinutes / 60)}
                <span className="ml-0.5 text-sm text-theme-muted">h</span>
              </p>
              <p className="text-xs text-theme-muted">all-time focus</p>
            </div>
          </div>

          <div className="mt-6 border-t border-theme-hair pt-4">
            <p className="mb-2 text-xs uppercase tracking-widest text-theme-subtle">
              recent
            </p>
            {sessions.length === 0 ? (
              <p className="text-xs text-theme-muted">no sessions yet — start one.</p>
            ) : (
              <ul className="flex flex-col gap-1 text-xs">
                {sessions
                  .filter((s) => s.completed)
                  .slice(-5)
                  .reverse()
                  .map((s) => (
                    <li key={s.id} className="flex justify-between text-theme-muted">
                      <span className="truncate pr-2">
                        {s.courseCode ? courseByCode(s.courseCode) : "general"}
                      </span>
                      <span>
                        {new Date(s.startedAt).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function phaseLabel(p: Phase) {
  return p === "focus" ? "25 minutes of deep work" : "5 minutes to reset";
}

function computeStats(sessions: PomodoroSession[]) {
  const completed = sessions.filter((s) => s.completed);
  const today = new Date().toISOString().slice(0, 10);
  const completedToday = completed.filter((s) =>
    s.startedAt.startsWith(today),
  ).length;
  const totalMinutes = completed.reduce((a, s) => a + s.focusMinutes, 0);

  // Streak: walk backward day-by-day, counting while a day has at least 1 completed session.
  const daysWithSessions = new Set(
    completed.map((s) => s.startedAt.slice(0, 10)),
  );
  let streakDays = 0;
  const cur = new Date();
  while (true) {
    const key = cur.toISOString().slice(0, 10);
    if (daysWithSessions.has(key)) {
      streakDays++;
      cur.setDate(cur.getDate() - 1);
    } else {
      break;
    }
  }

  return { completedToday, streakDays, totalMinutes };
}
