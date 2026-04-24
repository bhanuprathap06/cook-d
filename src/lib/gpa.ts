import { Course, MarkEntry } from "@/types";

/**
 * Standard Indian engineering grade scale (10-point).
 * Adjust values here if your institution uses a different scale.
 */
export const GRADE_POINTS: Record<string, number> = {
  O:  10,
  "A+": 9,
  A:   8,
  "B+": 7,
  B:   6,
  C:   5,
  P:   4,
  F:   0,
  Ab:  0,
};

export const GRADE_ORDER = ["O", "A+", "A", "B+", "B", "C", "P", "F"] as const;
export type Grade = (typeof GRADE_ORDER)[number];

/** Map a 0–100 percent score to a letter grade (relative absolute scale). */
export function scoreToGrade(percent: number): Grade {
  if (percent >= 91) return "O";
  if (percent >= 81) return "A+";
  if (percent >= 71) return "A";
  if (percent >= 61) return "B+";
  if (percent >= 56) return "B";
  if (percent >= 50) return "C";
  if (percent >= 40) return "P";
  return "F";
}

/** Weighted score (0–100) for a course from its mark entries. */
export function courseScore(courseCode: string, marks: MarkEntry[]): number {
  const relevant = marks.filter((m) => m.courseCode === courseCode);
  if (!relevant.length) return 0;
  const totalWeight = relevant.reduce((a, m) => a + m.weight, 0);
  if (!totalWeight) return 0;
  const weighted = relevant.reduce(
    (a, m) => a + (m.scored / m.max) * m.weight,
    0,
  );
  return (weighted / totalWeight) * 100;
}

export interface GPAInput {
  courseCode: string;
  credits: number;
  grade: Grade;
}

/** Compute GPA from (credits, grade) pairs. */
export function computeGPA(inputs: GPAInput[]): number {
  const totalCredits = inputs.reduce((a, i) => a + i.credits, 0);
  if (!totalCredits) return 0;
  const weighted = inputs.reduce(
    (a, i) => a + (GRADE_POINTS[i.grade] ?? 0) * i.credits,
    0,
  );
  return weighted / totalCredits;
}

/**
 * Project GPA based on current marks for already-assessed courses,
 * and user-provided expected grades for the remaining ones.
 */
export interface ProjectionInput {
  courses: Course[];
  marks: MarkEntry[];
  expectedGrades?: Record<string, Grade>; // courseCode → grade
}

export function projectGPA({
  courses,
  marks,
  expectedGrades = {},
}: ProjectionInput): { gpa: number; breakdown: GPAInput[] } {
  const breakdown: GPAInput[] = courses.map((c) => {
    const override = expectedGrades[c.code];
    if (override) {
      return { courseCode: c.code, credits: c.credits, grade: override };
    }
    const score = courseScore(c.code, marks);
    return {
      courseCode: c.code,
      credits: c.credits,
      grade: scoreToGrade(score),
    };
  });
  return { gpa: computeGPA(breakdown), breakdown };
}

/** Find the minimum grade needed in remaining courses to hit a target GPA. */
export function requiredGradeForTarget(
  current: GPAInput[],
  remaining: Course[],
  targetGPA: number,
): Grade | null {
  for (const grade of GRADE_ORDER) {
    const hypothetical: GPAInput[] = [
      ...current,
      ...remaining.map((c) => ({
        courseCode: c.code,
        credits: c.credits,
        grade,
      })),
    ];
    if (computeGPA(hypothetical) >= targetGPA) return grade;
  }
  return null;
}
