"use client";

import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat"];

export default function TimetablePage() {
  const { data, courseByCode } = useApp();
  const today = (new Date().getDay() + 6) % 7;

  const byDay: Record<number, typeof data.timetable> = {};
  data.timetable.forEach((s) => {
    (byDay[s.day] ??= []).push(s);
  });

  return (
    <div className="flex flex-col gap-6 pb-24">
      <header>
        <p className="text-xs uppercase tracking-widest text-theme-subtle">timetable</p>
        <h1 className="font-display text-3xl font-bold">your week</h1>
      </header>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {DAYS.map((label, day) => {
          const slots = (byDay[day] ?? []).sort((a, b) =>
            a.start.localeCompare(b.start),
          );
          const isToday = day === today;
          return (
            <div
              key={day}
              className={cn(
                "rounded-xl border bg-theme-surface p-5",
                isToday ? "border-theme-text/40" : "border-theme-hair",
              )}
            >
              <div className="mb-3 flex items-center justify-between">
                <p
                  className={cn(
                    "text-xs uppercase tracking-widest",
                    isToday ? "text-theme-text" : "text-theme-subtle",
                  )}
                >
                  {label} {isToday && "· today"}
                </p>
                <span className="text-xs text-theme-muted">{slots.length} classes</span>
              </div>
              {slots.length === 0 ? (
                <p className="text-sm text-theme-muted">free day</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {slots.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-lg bg-theme-text/5 p-3"
                    >
                      <div className="w-14 text-xs font-semibold">
                        {s.start}
                        <div className="text-theme-muted">{s.end}</div>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {courseByCode(s.courseCode)}
                        </p>
                        <p className="text-xs text-theme-muted">
                          {s.type ?? "class"} · {s.room ?? "—"}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
