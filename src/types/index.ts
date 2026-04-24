// ─── Core domain types for cook'd ───────────────────────────

export interface Student {
  name: string;
  registrationNumber: string;
  program: string;      // e.g., "B.Tech CSE"
  year: number;         // e.g., 2
  section: string;      // e.g., "D"
  batch: string;        // e.g., "2024-28"
}

export interface Course {
  code: string;         // e.g., "21CSC206T"
  title: string;        // e.g., "Software Engineering"
  slot: string;         // e.g., "A"
  credits: number;
  faculty?: string;
  category?: string;    // e.g., "Theory" | "Practical"
}

// ─── Attendance ─────────────────────────────────────────────

export interface AttendanceRecord {
  courseCode: string;
  attended: number;
  total: number;
  percent: number;
  status: AttendanceStatus;
  marginClasses: number; // negative → classes to attend to reach threshold
}

export type AttendanceStatus = "safe" | "warn" | "danger" | "cooked";

// ─── Marks ──────────────────────────────────────────────────

export interface MarkEntry {
  courseCode: string;
  assessment: string;  // e.g., "CT-1", "Assignment-2"
  scored: number;
  max: number;
  weight: number;      // contribution toward final grade
  date?: string;       // ISO
}

// ─── Timetable & Calendar ───────────────────────────────────

export interface ScheduleSlot {
  day: number;         // 0=Mon … 6=Sun
  start: string;       // "HH:mm"
  end: string;         // "HH:mm"
  courseCode: string;
  room?: string;
  type?: "theory" | "lab" | "tutorial";
}

export interface CalendarEvent {
  date: string;        // ISO date
  title: string;
  kind: "holiday" | "exam" | "event";
  description?: string;
}

// ─── Feature: Assignments ───────────────────────────────────

export interface Assignment {
  id: string;
  courseCode: string;
  title: string;
  due: string;         // ISO date
  priority: "low" | "med" | "high";
  done: boolean;
  notes?: string;
  createdAt: string;
}

// ─── Feature: Pomodoro ──────────────────────────────────────

export interface PomodoroSession {
  id: string;
  courseCode?: string;
  focusMinutes: number;
  breakMinutes: number;
  startedAt: string;
  completedAt?: string;
  completed: boolean;
}

// ─── Feature: GPA what-if ───────────────────────────────────

export interface GPAScenario {
  id: string;
  name: string;
  createdAt: string;
  assumptions: Array<{
    courseCode: string;
    expectedGrade: string; // "O" | "A+" | "A" | "B+" | "B" | "C" | "F"
    credits: number;
  }>;
  projectedGPA: number;
}

// ─── Aggregate payload ──────────────────────────────────────

export interface AcademiaData {
  student: Student;
  courses: Course[];
  attendance: AttendanceRecord[];
  marks: MarkEntry[];
  timetable: ScheduleSlot[];
  calendar: CalendarEvent[];
  lastSyncedAt?: string;
}
