"use client";

import { useApp } from "@/context/AppContext";
import { overallAttendance, describeStatus } from "@/lib/attendance";
import { cn } from "@/lib/utils";

export default function AttendancePage() {
  const { data, courseByCode } = useApp();
  const overall = overallAttendance(data.attendance);
  const sorted = [...data.attendance].sort((a, b) => a.percent - b.percent);

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header>
        <p className="text-xs uppercase tracking-widest text-theme-subtle">attendance</p>
        <h1 className="font-display text-3xl font-bold">how cooked are you?</h1>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-theme-hair bg-theme-surface p-5 md:col-span-1">
          <p className="text-xs uppercase tracking-widest text-theme-subtle">overall</p>
          <p className="mt-3 font-display text-5xl font-bold">
            {overall.percent.toFixed(1)}
            <span className="text-2xl text-theme-muted">%</span>
          </p>
          <p className="mt-2 text-sm text-theme-muted">
            {overall.attended} / {overall.total} classes attended
          </p>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-theme-text/10">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                overall.status === "safe"
                  ? "bg-signal-safe"
                  : overall.status === "warn"
                  ? "bg-signal-warn"
                  : "bg-signal-danger",
              )}
              style={{ width: `${Math.min(100, overall.percent)}%` }}
            />
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-theme-muted">
            <span>0%</span>
            <span className="font-medium text-theme-text">75% threshold</span>
            <span>100%</span>
          </div>
        </div>

        <div className="rounded-xl border border-theme-hair bg-theme-surface p-5 md:col-span-2">
          <p className="mb-4 text-xs uppercase tracking-widest text-theme-subtle">
            subject-wise breakdown
          </p>
          <ul className="flex flex-col divide-y divide-theme-hair">
            {sorted.map((r) => (
              <li key={r.courseCode} className="py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{courseByCode(r.courseCode)}</p>
                    <p className="text-xs text-theme-muted">
                      {r.courseCode} · {r.attended} / {r.total}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-semibold",
                      r.status === "safe" && "bg-signal-safe/10 text-signal-safe",
                      r.status === "warn" && "bg-signal-warn/10 text-signal-warn",
                      (r.status === "danger" || r.status === "cooked") &&
                        "bg-signal-danger/10 text-signal-danger",
                    )}
                  >
                    {r.percent.toFixed(0)}%
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-theme-text/10">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      r.status === "safe" && "bg-signal-safe",
                      r.status === "warn" && "bg-signal-warn",
                      (r.status === "danger" || r.status === "cooked") &&
                        "bg-signal-danger",
                    )}
                    style={{ width: `${Math.min(100, r.percent)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-theme-muted">{describeStatus(r)}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
