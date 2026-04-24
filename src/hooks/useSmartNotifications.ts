"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { Assignment } from "@/types";

/**
 * Opt-in smart notifications. Runs on a 30-minute interval while the tab is open
 * and fires at most one notification per (rule, target, day) pair.
 */
export function useSmartNotifications() {
  const { data, courseByCode } = useApp();
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const seenStore = useLocalStorage<Record<string, string>>(
    "cookd.notifSeen.v1",
    {},
  );
  const assignmentStore = useLocalStorage<Assignment[]>(
    STORAGE_KEYS.assignments,
    [],
  );

  useEffect(() => {
    if (typeof Notification === "undefined") return;
    setPermission(Notification.permission);
  }, []);

  useEffect(() => {
    if (permission !== "granted") return;

    function check() {
      const today = new Date().toISOString().slice(0, 10);
      const seen = { ...seenStore.value };
      let changed = false;

      const notify = (key: string, title: string, body: string) => {
        const dedupe = `${today}:${key}`;
        if (seen[dedupe]) return;
        new Notification(title, { body });
        seen[dedupe] = new Date().toISOString();
        changed = true;
      };

      // Rule 1: attendance in danger/cooked status.
      for (const r of data.attendance) {
        if (r.status === "cooked" || r.status === "danger") {
          notify(
            `att:${r.courseCode}`,
            "attendance alert",
            `${courseByCode(r.courseCode)} — ${r.percent.toFixed(0)}%. need to attend ${Math.abs(r.marginClasses)} in a row.`,
          );
        }
      }

      // Rule 2: exam within 48 hours.
      const soon = new Date(Date.now() + 48 * 3600 * 1000);
      for (const e of data.calendar) {
        if (e.kind !== "exam") continue;
        const d = new Date(e.date);
        if (d >= new Date() && d <= soon) {
          notify(`exam:${e.date}:${e.title}`, "exam soon", `${e.title} on ${e.date}`);
        }
      }

      // Rule 3: assignments due tomorrow.
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      for (const a of assignmentStore.value) {
        if (!a.done && a.due === tomorrow) {
          notify(
            `asg:${a.id}`,
            "assignment due tomorrow",
            `${a.title} — ${courseByCode(a.courseCode)}`,
          );
        }
      }

      if (changed) seenStore.setValue(seen);
    }

    check();
    const id = setInterval(check, 30 * 60 * 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permission, data, assignmentStore.value]);

  async function requestPermission() {
    if (typeof Notification === "undefined") return;
    const result = await Notification.requestPermission();
    setPermission(result);
  }

  return { permission, requestPermission };
}
