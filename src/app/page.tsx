import Link from "next/link";
import { Flame } from "@/components/icons";

export default function Landing() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal-focus/10 blur-3xl" />
      </div>

      <div className="flex flex-col items-center text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-theme-hair px-3 py-1 text-xs uppercase tracking-widest text-theme-muted">
          <Flame className="h-3.5 w-3.5" />
          built for students
        </div>

        <h1 className="font-display text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
          cook&rsquo;d
        </h1>

        <p className="mt-6 max-w-xl text-lg text-theme-muted">
          a private, offline-first dashboard for your attendance, marks, timetable,
          assignments, focus sessions — and four local AI agents that actually
          know about your courses.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="rounded-lg bg-theme-text px-6 py-3 font-medium text-theme-bg transition-opacity hover:opacity-85"
          >
            open the dashboard
          </Link>
          <Link
            href="/ask"
            className="rounded-lg border border-theme-hair px-6 py-3 font-medium text-theme-text transition-colors hover:bg-theme-text/5"
          >
            try the AI agents
          </Link>
        </div>

        <p className="mt-16 text-xs text-theme-subtle">
          running on mock data and a local ollama daemon — nothing leaves your laptop.
        </p>
      </div>
    </main>
  );
}
