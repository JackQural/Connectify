import type { Frequency, Impact } from "@/core/problem-rules";

export const FREQUENCY_LABELS: Record<Frequency, string> = {
  daily: "Every day",
  weekly: "Every week",
  monthly: "Every month",
  rarely: "Now and then",
};

export const IMPACT_LABELS: Record<Impact, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

/** "1 person", "10 people". */
export const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);

/** "1 person faces this", "10 people face this". */
export const facingText = (n: number) => `${people(n)} ${n === 1 ? "faces" : "face"} this`;

// Dates are rendered on the server; show them in India time, where our users are.
const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
export const formatDate = (d: Date) => dateFormat.format(d);
