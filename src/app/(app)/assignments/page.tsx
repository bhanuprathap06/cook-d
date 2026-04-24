"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { Assignment } from "@/types";
import { cn } from "@/lib/utils";
import { Plus, Check, X } from "@/components/icons";

export default function AssignmentsPage() {
  const { data, courseByCode } = useApp();
  const { value, setValue, hydrated } = useLocalStorage<Assignment[]>(
    STORAGE_KEYS.assignments,
    [],
  );
  const [showForm, setShowForm] = useState(false);

  const now = new Date().toISOString().slice(0, 10);
  const [active, done] = useMemo(() => {
    const a: Assignment[] = [];
    const d: Assignment[] = [];
    value.forEach((it) => (it.done ? d.push(it) : a.push(it)));
    a.sort((x, y) => x.due.localeCompare(y.due));
    d.sort((x, y) => y.createdAt.localeCompare(x.createdAt));
    return [a, d];
  }, [value]);

  function toggle(id: string) {
    setValue((v) => v.map((a) => (a.id === id ? { ...a, done: !a.done } : a)));
  }
  function remove(id: string) {
    setValue((v) => v.filter((a) => a.id !== id));
  }
  function add(a: Omit<Assignment, "id" | "createdAt" | "done">) {
    setValue((v) => [
      ...v,
      {
        ...a,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        done: false,
      },
    ]);
    setShowForm(false);
  }

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-theme-subtle">
            assignments
          </p>
          <h1 className="font-display text-3xl font-bold">what&rsquo;s due</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 rounded-lg bg-theme-text px-4 py-2 text-sm font-medium text-theme-bg"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "cancel" : "add"}
        </button>
      </header>

      {showForm && (
        <AssignmentForm
          courses={data.courses}
          onSubmit={add}
        />
      )}

      <section>
        <h2 className="mb-3 text-xs uppercase tracking-widest text-theme-subtle">
          active ({active.length})
        </h2>
        {!hydrated ? (
          <p className="text-sm text-theme-muted">loading…</p>
        ) : active.length === 0 ? (
          <div className="rounded-xl border border-dashed border-theme-hair p-8 text-center text-sm text-theme-muted">
            nothing on the list. take a breath.
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {active.map((a) => {
              const daysOut = daysUntil(a.due);
              return (
                <li
                  key={a.id}
                  className="flex items-center gap-3 rounded-xl border border-theme-hair bg-theme-surface p-4"
                >
                  <button
                    type="button"
                    onClick={() => toggle(a.id)}
                    aria-label="mark done"
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-theme-hair hover:border-signal-safe"
                  >
                    <Check className="h-3.5 w-3.5 text-theme-subtle" />
                  </button>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-theme-muted">
                      {courseByCode(a.courseCode)} · due {fmt(a.due)}
                      {a.notes ? ` · ${a.notes}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 text-[10px] uppercase tracking-wider",
                        a.priority === "high" && "bg-signal-danger/10 text-signal-danger",
                        a.priority === "med" && "bg-signal-warn/10 text-signal-warn",
                        a.priority === "low" && "bg-theme-text/5 text-theme-muted",
                      )}
                    >
                      {a.priority}
                    </span>
                    <span
                      className={cn(
                        "text-xs",
                        daysOut < 2
                          ? "text-signal-danger"
                          : daysOut < 5
                          ? "text-signal-warn"
                          : "text-theme-muted",
                      )}
                    >
                      {daysOut <= 0 ? "today" : `${daysOut}d`}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(a.id)}
                      className="text-theme-subtle hover:text-signal-danger"
                      aria-label="delete"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {done.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs uppercase tracking-widest text-theme-subtle">
            done ({done.length})
          </h2>
          <ul className="flex flex-col gap-2">
            {done.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-3 rounded-lg bg-theme-text/5 p-3 text-sm text-theme-muted line-through"
              >
                <button
                  type="button"
                  onClick={() => toggle(a.id)}
                  className="flex h-5 w-5 items-center justify-center rounded-md bg-signal-safe/20 text-signal-safe"
                >
                  <Check className="h-3 w-3" />
                </button>
                <span className="flex-1">{a.title}</span>
                <button
                  type="button"
                  onClick={() => remove(a.id)}
                  className="text-theme-subtle hover:text-signal-danger"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function AssignmentForm({
  courses,
  onSubmit,
}: {
  courses: { code: string; title: string }[];
  onSubmit: (a: Omit<Assignment, "id" | "createdAt" | "done">) => void;
}) {
  const [title, setTitle] = useState("");
  const [courseCode, setCourseCode] = useState(courses[0]?.code ?? "");
  const [due, setDue] = useState(
    new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
  );
  const [priority, setPriority] = useState<"low" | "med" | "high">("med");
  const [notes, setNotes] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onSubmit({ title: title.trim(), courseCode, due, priority, notes });
      }}
      className="rounded-xl border border-theme-hair bg-theme-surface p-5"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <input
          type="text"
          required
          placeholder="assignment title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 text-sm outline-none focus:border-theme-text/40"
        />
        <select
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
          className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 text-sm outline-none"
        >
          {courses.map((c) => (
            <option key={c.code} value={c.code}>
              {c.title}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={due}
          onChange={(e) => setDue(e.target.value)}
          className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 text-sm outline-none"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value as "low" | "med" | "high")}
          className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 text-sm outline-none"
        >
          <option value="low">low priority</option>
          <option value="med">medium priority</option>
          <option value="high">high priority</option>
        </select>
        <input
          type="text"
          placeholder="notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="rounded-lg border border-theme-hair bg-theme-bg px-3 py-2 text-sm outline-none md:col-span-2"
        />
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          className="rounded-lg bg-theme-text px-4 py-2 text-sm font-medium text-theme-bg"
        >
          add assignment
        </button>
      </div>
    </form>
  );
}

function daysUntil(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.ceil(ms / 86400000);
}
function fmt(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });
}
