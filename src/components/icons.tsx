import { SVGProps } from "react";

type I = SVGProps<SVGSVGElement>;

const base = (d: string) => (props: I) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    width="20"
    height="20"
    {...props}
  >
    <path d={d} />
  </svg>
);

// Hand-rolled lucide-style icons so we aren't stuck on the resolved lucide-react version.
export const Home = base("M3 11l9-8 9 8M5 10v10a1 1 0 0 0 1 1h3v-6h6v6h3a1 1 0 0 0 1-1V10");
export const Calendar = base("M8 2v4M16 2v4M3 10h18M5 6h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z");
export const Check = base("M20 6L9 17l-5-5");
export const ChevronRight = base("M9 18l6-6-6-6");
export const ChevronLeft = base("M15 18l-6-6 6-6");
export const Timer = base("M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM9 2h6");
export const ListChecks = base("M3 6h2l1 1h15M3 12h2l1 1h15M3 18h2l1 1h15");
export const TrendingUp = base("M3 17l6-6 4 4 8-8M14 7h7v7");
export const Bell = base("M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M13.73 21a2 2 0 0 1-3.46 0");
export const Settings = base("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z");
export const Plus = base("M12 5v14M5 12h14");
export const X = base("M18 6L6 18M6 6l12 12");
export const Play = base("M5 3l14 9-14 9V3z");
export const Pause = base("M6 4h4v16H6zM14 4h4v16h-4z");
export const RotateCcw = base("M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5");
export const GraduationCap = base("M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5");
export const BookOpen = base("M2 4h7a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2zM22 4h-7a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h8z");
export const Flame = base("M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z");
export const Target = base("M12 12m-10 0a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 12m-6 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0");
export const Sparkles = base("M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z");
