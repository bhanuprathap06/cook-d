import { AttendanceRecord, AttendanceStatus } from "@/types";

const THRESHOLD = 0.75; // 75% attendance gate

export function computeStatus(percent: number): AttendanceStatus {
  if (percent >= 85) return "safe";
  if (percent >= 75) return "warn";
  if (percent >= 65) return "danger";
  return "cooked";
}

/**
 * How many classes can you skip (positive margin) or need to attend
 * consecutively (negative number → recovery) to be at 75% exactly.
 */
export function computeMargin(attended: number, total: number): number {
  if (total === 0) return 0;
  const pct = attended / total;
  if (pct >= THRESHOLD) {
    // Safe: number of future classes you could miss.
    return Math.floor((attended - THRESHOLD * total) / THRESHOLD);
  }
  // Danger: consecutive classes you'd need to attend.
  let needed = 0;
  while (
    total + needed > 0 &&
    (attended + needed) / (total + needed) < THRESHOLD
  ) {
    needed++;
  }
  return -needed;
}

export function buildAttendanceRecord(
  courseCode: string,
  attended: number,
  total: number,
): AttendanceRecord {
  const percent = total ? (attended / total) * 100 : 0;
  return {
    courseCode,
    attended,
    total,
    percent,
    status: computeStatus(percent),
    marginClasses: computeMargin(attended, total),
  };
}

export function overallAttendance(records: AttendanceRecord[]) {
  const attended = records.reduce((a, r) => a + r.attended, 0);
  const total = records.reduce((a, r) => a + r.total, 0);
  const pct = total ? (attended / total) * 100 : 0;
  return { attended, total, percent: pct, status: computeStatus(pct) };
}

/** Human-readable description of an attendance record. */
export function describeStatus(r: AttendanceRecord): string {
  if (r.status === "safe")
    return `you can miss ${r.marginClasses} more class${r.marginClasses === 1 ? "" : "es"}`;
  if (r.status === "warn") return "just above the line — stay sharp";
  if (r.status === "danger")
    return `attend ${Math.abs(r.marginClasses)} in a row to recover`;
  return `cooked — you'd need to attend ${Math.abs(r.marginClasses)} in a row`;
}
