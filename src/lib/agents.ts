import { AcademiaData, Assignment } from "@/types";
import { overallAttendance, describeStatus } from "@/lib/attendance";
import { courseScore, scoreToGrade, projectGPA } from "@/lib/gpa";

export type AgentId = "tutor" | "planner" | "distiller" | "coach";

export interface AgentDef {
  id: AgentId;
  name: string;
  blurb: string;
  emoji: string;
  /** When true, current academic data is appended as context to every turn. */
  injectContext: boolean;
  systemPrompt: string;
  /** Suggested first prompts surfaced in the UI. */
  starters: string[];
}

export const AGENTS: Record<AgentId, AgentDef> = {
  tutor: {
    id: "tutor",
    name: "study buddy",
    blurb: "general-purpose tutor for any subject",
    emoji: "📚",
    injectContext: true,
    systemPrompt: `you are a patient and clear study buddy for a college student. be concise. use plain language. work problems step by step when asked. when explaining, prefer short paragraphs and simple examples. never invent facts about the student's courses — if you need information you don't have, say so and ask one specific clarifying question.`,
    starters: [
      "explain a concept I'm stuck on",
      "walk me through this problem step by step",
      "give me 5 quick practice questions on a topic",
    ],
  },
  planner: {
    id: "planner",
    name: "plan architect",
    blurb: "build a study schedule for upcoming exams",
    emoji: "🗓️",
    injectContext: true,
    systemPrompt: `you are a study planner. given the student's upcoming exams and current marks, produce realistic, day-by-day study plans. respect time constraints. weight time by current weakness (lower current score → more time). always output as a clean ordered list grouped by day. keep total study time per day to a sensible amount (3–6 hours). end with one motivating sentence.`,
    starters: [
      "build a 7-day plan for my next exam",
      "where should I focus this weekend?",
      "make a revision schedule for finals",
    ],
  },
  distiller: {
    id: "distiller",
    name: "notes distiller",
    blurb: "turn raw notes into clean summaries",
    emoji: "✂️",
    injectContext: false,
    systemPrompt: `you turn rough lecture notes or readings into clean study material. always produce: (1) a 3-sentence summary, (2) a bulleted list of key concepts (max 8), (3) 3 likely exam questions with one-line answers. keep formatting tight and consistent. preserve technical terms verbatim.`,
    starters: [
      "summarize these notes",
      "make flashcards from this content",
      "give me likely exam questions on this material",
    ],
  },
  coach: {
    id: "coach",
    name: "coach",
    blurb: "data-driven advice on what to focus on now",
    emoji: "🎯",
    injectContext: true,
    systemPrompt: `you are an academic coach. given the student's attendance, marks, and assignment list, give one short, specific recommendation for what to focus on right now. be direct and warm — not preachy. limit to 3 short sentences. if attendance is in danger zone, mention it first. if there is an exam within 5 days, prioritize that. cite the specific subject by name.`,
    starters: [
      "what should I focus on today?",
      "am I on track this week?",
      "where am I losing the most ground?",
    ],
  },
};

/** Build a compact, structured context string from academic data. */
export function buildContext(
  data: AcademiaData,
  assignments: Assignment[],
): string {
  const overall = overallAttendance(data.attendance);
  const { gpa } = projectGPA({ courses: data.courses, marks: data.marks });

  const courseLines = data.courses.map((c) => {
    const score = courseScore(c.code, data.marks);
    const grade = scoreToGrade(score);
    const att = data.attendance.find((a) => a.courseCode === c.code);
    const attBit = att
      ? `att ${att.percent.toFixed(0)}% (${att.status})`
      : "no att data";
    return `- ${c.title} [${c.code}] · ${c.credits}cr · score ${score.toFixed(0)} (${grade}) · ${attBit}`;
  });

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingExams = data.calendar
    .filter((e) => e.kind === "exam" && e.date >= todayIso)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5)
    .map((e) => `- ${e.title} on ${e.date}`);

  const openAssignments = assignments
    .filter((a) => !a.done)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 8)
    .map((a) => {
      const course = data.courses.find((c) => c.code === a.courseCode);
      return `- ${a.title} (${course?.title ?? a.courseCode}) · due ${a.due} · ${a.priority} priority`;
    });

  const watchlist = data.attendance
    .filter((r) => r.status === "danger" || r.status === "cooked")
    .map((r) => {
      const c = data.courses.find((x) => x.code === r.courseCode);
      return `- ${c?.title ?? r.courseCode}: ${describeStatus(r)}`;
    });

  return [
    `STUDENT CONTEXT (today is ${todayIso}):`,
    `- ${data.student.name}, ${data.student.program}, year ${data.student.year}`,
    `- overall attendance: ${overall.percent.toFixed(1)}% (${overall.status})`,
    `- projected GPA: ${gpa.toFixed(2)}`,
    "",
    "COURSES:",
    ...courseLines,
    "",
    upcomingExams.length ? "UPCOMING EXAMS:" : null,
    ...upcomingExams,
    "",
    openAssignments.length ? "OPEN ASSIGNMENTS:" : null,
    ...openAssignments,
    "",
    watchlist.length ? "WATCHLIST (attendance at risk):" : null,
    ...watchlist,
  ]
    .filter((line) => line !== null)
    .join("\n");
}
