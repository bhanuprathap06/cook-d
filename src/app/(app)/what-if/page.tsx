"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/context/AppContext";
import {
  Grade,
  GRADE_ORDER,
  GRADE_POINTS,
  projectGPA,
  scoreToGrade,
  courseScore,
} from "@/lib/gpa";
import { cn } from "@/lib/utils";
import { Target } from "@/components/icons";

export default function WhatIfPage() {
  const { data, courseByCode } = useApp();
  const [overrides, setOverrides] = useState<Record<string, Grade>>({});

  const current = useMemo(
    () => projectGPA({ courses: data.courses, marks: data.marks }),
    [data],
  );
  const simulated = useMemo(
    () =>
      projectGPA({
        courses: data.courses,
        marks: data.marks,
        expectedGrades: overrides,
      }),
    [data, overrides],
  );

  const delta = simulated.gpa - current.gpa;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header>
        <p className="text-xs uppercase tracking-widest text-theme-subtle">
          what-if
        </p>
        <h1 className="font-display text-3xl font-bold">simulate your GPA</h1>
        <p className="mt-2 max-w-xl text-sm text-theme-muted">
          change the grade on any course to see how your overall GPA moves. nothing
          saves back to your real marks.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-theme-hair bg-theme-surface p-5">
          <p className="text-xs uppercase tracking-widest text-theme-subtle">
            current
          </p>
          <p className="mt-2 font-display text-4xl font-bold">
            {current.gpa.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-theme-muted">
            based on recorded marks
          </p>
        </div>
        <div className="rounded-xl border border-theme-text/30 bg-theme-surface p-5">
          <p className="text-xs uppercase tracking-widest text-theme-subtle">
            simulated
          </p>
          <p className="mt-2 font-display text-4xl font-bold text-signal-focus">
            {simulated.gpa.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-theme-muted">
            {Object.keys(overrides).length} override
            {Object.keys(overrides).length === 1 ? "" : "s"}
          </p>
        </div>
        <div
          className={cn(
            "rounded-xl border p-5",
            delta > 0
              ? "border-signal-safe/40 bg-signal-safe/10"
              : delta < 0
              ? "border-signal-danger/40 bg-signal-danger/10"
              : "border-theme-hair bg-theme-surface",
          )}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-widest text-theme-subtle">
              delta
            </p>
            <Target className="h-4 w-4 text-theme-muted" />
          </div>
          <p
            className={cn(
              "mt-2 font-display text-4xl font-bold",
              delta > 0 && "text-signal-safe",
              delta < 0 && "text-signal-danger",
            )}
          >
            {delta >= 0 ? "+" : ""}
            {delta.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-theme-muted">
            {delta > 0
              ? "that's a glow-up"
              : delta < 0
              ? "watch out"
              : "no change yet"}
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xs uppercase tracking-widest text-theme-subtle">
          set hypothetical grades
        </h2>
        <ul className="flex flex-col gap-2">
          {data.courses.map((c) => {
            const score = courseScore(c.code, data.marks);
            const baseGrade = scoreToGrade(score);
            const override = overrides[c.code];
            return (
              <li
                key={c.code}
                className="flex items-center gap-4 rounded-xl border border-theme-hair bg-theme-surface px-5 py-4"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium">{courseByCode(c.code)}</p>
                  <p className="text-xs text-theme-muted">
                    {c.code} · {c.credits} credits · current {baseGrade} (
                    {score.toFixed(0)})
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {GRADE_ORDER.map((g) => {
                    const active = (override ?? baseGrade) === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          setOverrides((o) => {
                            const next = { ...o };
                            if (g === baseGrade) delete next[c.code];
                            else next[c.code] = g;
                            return next;
                          })
                        }
                        className={cn(
                          "rounded-md px-2 py-1 text-xs font-semibold transition-colors",
                          active
                            ? "bg-theme-text text-theme-bg"
                            : "bg-theme-text/5 text-theme-muted hover:bg-theme-text/10",
                        )}
                        title={`${g} (${GRADE_POINTS[g]} pts)`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {Object.keys(overrides).length > 0 && (
        <button
          type="button"
          onClick={() => setOverrides({})}
          className="self-start rounded-lg border border-theme-hair px-4 py-2 text-sm text-theme-muted hover:bg-theme-text/5"
        >
          reset simulation
        </button>
      )}
    </div>
  );
}
