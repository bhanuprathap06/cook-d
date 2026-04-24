"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { AppProvider, useApp } from "@/context/AppContext";
import { useSmartNotifications } from "@/hooks/useSmartNotifications";
import { cn } from "@/lib/utils";
import {
  Home,
  Calendar,
  ListChecks,
  TrendingUp,
  BookOpen,
  Timer,
  Target,
  Settings,
  Sparkles,
} from "@/components/icons";
import { ThemeSwitcher } from "./ThemeSwitcher";

const NAV = [
  { href: "/dashboard", label: "home", icon: Home },
  { href: "/attendance", label: "attendance", icon: ListChecks },
  { href: "/marks", label: "marks", icon: TrendingUp },
  { href: "/timetable", label: "timetable", icon: Calendar },
  { href: "/assignments", label: "assignments", icon: BookOpen },
  { href: "/focus", label: "focus", icon: Timer },
  { href: "/what-if", label: "what-if", icon: Target },
  { href: "/ask", label: "ai agents", icon: Sparkles },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <AppProvider>
      <ShellInner>{children}</ShellInner>
    </AppProvider>
  );
}

function ShellInner({ children }: { children: ReactNode }) {
  useSmartNotifications(); // attendance/exam/assignment alerts
  return (
    <div className="flex min-h-screen bg-theme-bg text-theme-text">
      <Sidebar />
      <div className="flex-1">
        <Topbar />
        <main className="mx-auto max-w-6xl px-6 py-8 md:px-10">{children}</main>
        <MobileNav />
      </div>
    </div>
  );
}

function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-screen w-60 flex-col border-r border-theme-hair bg-theme-surface p-5 md:flex">
      <Link href="/" className="mb-10 flex items-center gap-2">
        <span className="inline-block h-2 w-2 rounded-full bg-signal-danger" />
        <span className="font-display text-xl font-extrabold tracking-tight">cook&rsquo;d</span>
      </Link>
      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active = pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-theme-text text-theme-bg"
                  : "text-theme-muted hover:bg-theme-text/5 hover:text-theme-text",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto">
        <Link
          href="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-theme-muted hover:bg-theme-text/5 hover:text-theme-text"
        >
          <Settings className="h-4 w-4" />
          settings
        </Link>
      </div>
    </aside>
  );
}

function Topbar() {
  const { data } = useApp();
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-theme-hair bg-theme-bg/70 px-6 py-3 backdrop-blur md:px-10">
      <div className="md:hidden">
        <Link href="/" className="font-display text-lg font-extrabold tracking-tight">
          cook&rsquo;d
        </Link>
      </div>
      <div className="hidden md:block">
        <p className="text-xs uppercase tracking-widest text-theme-subtle">
          {data.student.program} • year {data.student.year} • section {data.student.section}
        </p>
        <p className="font-display text-lg font-semibold leading-tight">
          hi, {data.student.name.split(" ")[0]} 👋
        </p>
      </div>
      <ThemeSwitcher />
    </header>
  );
}

function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-theme-hair bg-theme-surface/95 px-2 py-2 backdrop-blur md:hidden">
      {NAV.slice(0, 5).map((item) => {
        const active = pathname?.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1 rounded-md px-3 py-1.5 text-[10px] uppercase tracking-wider transition-colors",
              active ? "text-theme-text" : "text-theme-subtle",
            )}
          >
            <Icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
