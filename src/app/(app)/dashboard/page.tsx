"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { overallAttendance, describeStatus } from "@/lib/attendance";
import { projectGPA } from "@/lib/gpa";
import { cn } from "@/lib/utils";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { Assignment } from "@/types";
import {
  ChevronRight,
  GraduationCap,
  ListChecks,
  Target,
} from "@/components/icons";
import { CoachWidget } from "@/components/CoachWidget";

const DAY_LABELS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export default function DashboardPage() {
  const { data, courseByCode } = useApp();
  const overall = overallAttendance(data.attendance);
  const { gpa } = projectGPA({ courses: data.courses, marks: data.marks });

  const assignmentsStore = useLocalStorage<Assignment[]>(
    STORAGE_KEYS.assignments,
    [],
  );
  const now = new Date();
  const upcoming = assignmentsStore.value
    .filter((a) => !a.done)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 3);

  const today = (new Date().getDay() + 6) % 7; // JS sun=0 → mon=0
  const todayClasses = data.timetable.filter((s) => s.day === today);
  const nextExam = data.calendar
    .filter((e) => e.kind === "exam" && e.date >= now.toISOString().slice(0, 10))
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  const criticalSubjects = data.attendance
    .filter((r) => r.status === "danger" || r.status === "cooked")
    .sort((a, b) => a.percent - b.percent);

  return (
    <div className="flex flex-col gap-6 pb-24">
      {/* Hero stats ───────────────────────── */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label="overall attendance"
          value={`${overall.percent.toFixed(1)}%`}
          hint={`${overall.attended} / ${overall.total} classes`}
          tone={
            overall.status === "safe"
              ? "safe"
              : overall.status === "warn"
              ? "warn"
              : "danger"
          }
          icon={<ListChecks className="h-4 w-4" />}
          href="/attendance"
        />
        <StatCard
          label="projected GPA"
          value={gpa.toFixed(2)}
          hint="based on current marks"
          tone="focus"
          icon={<GraduationCap className="h-4 w-4" />}
          href="/what-if"
        />
        <StatCard
          label="next exam"
          value={nextExam?.title ?? "none scheduled"}
          hint={
            nextExam
              ? `${daysUntil(nextExam.date)} days away`
              : "enjoy the quiet"
          }
          tone="warn"
          icon={<Target className="h-4 w-4" />}
          href="/timetable"
        />
      </section>

      {/* Today ────────────────────────────── */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-theme-hair bg-theme-surface p-5 md:col-span-2">
          <header className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-theme-subtle">
                {DAY_LABELS[today]} • today
              </p>
              <h2 className="font-display text-xl font-semibold">your schedule</h2>
            </div>
            <Link
              href="/timetable"
              className="flex items-center gap-1 text-xs text-theme-muted hover:text-theme-text"
            >
              full week <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </header>
          {todayClasses.length === 0 ? (
            <p className="text-sm text-theme-muted">no classes today — rare dub</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {todayClasses.map((s, i) => (
                <li
                  key={i}
                  className="flex items-center gap-4 rounded-lg bg-theme-text/5 px-4 py-3"
                >
                  <div className="w-14 text-xs font-semibold text-theme-text">
                    {s.start}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      {courseByCode(s.courseCode)}
                    </p>
                    <p className="text-xs text-theme-muted">
                      {s.courseCode} · {s.type ?? "class"} · {s.room ?? "—"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-theme-hair bg-theme-surface p-5">
          <header className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-theme-subtle">
                due soon
              </p>
              <h2 className="font-display text-xl font-semibold">assignments</h2>
            </div>
            <Link
              href="/assignments"
              className="flex items-center gap-1 text-xs text-theme-muted hover:text-theme-text"
            >
              all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </header>
          {upcoming.length === 0 ? (
            <div className="flex flex-col items-start gap-2 rounded-lg bg-theme-text/5 p-4 text-sm text-theme-muted">
              <p>nothing on the list yet.</p>
              <Link href="/assignments" className="text-xs font-medium text-theme-text underline">
                add one →
              </Link>
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {upcoming.map((a) => (
                <li
                  key={a.id}
                  className="rounded-lg bg-theme-text/5 p-3 text-sm"
                >
                  <p className="font-medium">{a.title}</p>
                  <p className="mt-1 text-xs text-theme-muted">
                    {courseByCode(a.courseCode)} · due {fmt(a.due)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Watchlist + Focus CTA ────────────── */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-theme-hair bg-theme-surface p-5 md:col-span-2">
          <header className="mb-4">
            <p className="text-xs uppercase tracking-widest text-theme-subtle">
              subjects on the edge
            </p>
            <h2 className="font-display text-xl font-semibold">watchlist</h2>
          </header>
          {criticalSubjects.length === 0 ? (
            <p className="text-sm text-theme-muted">clean slate — keep it up.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-theme-hair">
              {criticalSubjects.map((r) => (
                <li
                  key={r.courseCode}
                  className="flex items-center justify-between py-3"
                >
                  <div>
                    <p className="text-sm font-medium">
                      {courseByCode(r.courseCode)}
                    </p>
                    <p className="text-xs text-theme-muted">{describeStatus(r)}</p>
                  </div>
                  <div
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-semibold",
                      r.status === "cooked"
                        ? "bg-signal-danger/10 text-signal-danger"
                        : "bg-signal-warn/10 text-signal-warn",
                    )}
                  >
                    {r.percent.toFixed(0)}%
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <CoachWidget />
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  tone,
  icon,
  href,
}: {
  label: string;
  value: string;
  hint: string;
  tone: "safe" | "warn" | "danger" | "focus";
  icon: React.ReactNode;
  href: string;
}) {
  const toneClass = {
    safe: "text-signal-safe",
    warn: "text-signal-warn",
    danger: "text-signal-danger",
    focus: "text-signal-focus",
  }[tone];

  return (
    <Link
      href={href}
      className="group rounded-xl border border-theme-hair bg-theme-surface p-5 transition-colors hover:border-theme-text/30"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-widest text-theme-subtle">{label}</p>
        <span className={cn("rounded-md bg-theme-text/5 p-1.5", toneClass)}>
          {icon}
        </span>
      </div>
      <p className="mt-4 font-display text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-theme-muted">{hint}</p>
    </Link>
  );
}

function daysUntil(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return Math.ceil((d.getTime() - now.getTime()) / 86400000);
}

function fmt(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short" });
}
