"use client";

import { useApp } from "@/context/AppContext";
import { courseScore, scoreToGrade, projectGPA } from "@/lib/gpa";

export default function MarksPage() {
  const { data, courseByCode } = useApp();
  const { gpa } = projectGPA({ courses: data.courses, marks: data.marks });

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-theme-subtle">marks</p>
          <h1 className="font-display text-3xl font-bold">your scorecard</h1>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-widest text-theme-subtle">GPA</p>
          <p className="font-display text-3xl font-bold text-signal-focus">
            {gpa.toFixed(2)}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-3">
        {data.courses.map((c) => {
          const score = courseScore(c.code, data.marks);
          const grade = scoreToGrade(score);
          const entries = data.marks.filter((m) => m.courseCode === c.code);
          return (
            <details
              key={c.code}
              className="group rounded-xl border border-theme-hair bg-theme-surface open:border-theme-text/30"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4">
                <div>
                  <p className="text-sm font-medium">{courseByCode(c.code)}</p>
                  <p className="text-xs text-theme-muted">
                    {c.code} · {c.credits} credits
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-display text-lg font-semibold">
                    {score.toFixed(1)}
                  </span>
                  <span className="rounded-md bg-theme-text/5 px-2 py-1 text-xs font-semibold text-theme-text">
                    {grade}
                  </span>
                </div>
              </summary>
              <ul className="divide-y divide-theme-hair border-t border-theme-hair px-5">
                {entries.length === 0 && (
                  <li className="py-3 text-sm text-theme-muted">
                    no assessments recorded yet.
                  </li>
                )}
                {entries.map((m, i) => (
                  <li key={i} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm">{m.assessment}</p>
                      <p className="text-xs text-theme-muted">
                        weight {m.weight}%
                      </p>
                    </div>
                    <p className="text-sm font-semibold">
                      {m.scored}
                      <span className="text-theme-muted"> / {m.max}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}
