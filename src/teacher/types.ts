import type { Entry, Ev, Report, Skill, Text } from "../model";
export type Cohort = "practice" | "demo";
export type Kind = "saved" | "seed" | "guided";
export type StudentRow = {
  id: string;
  unit: string;
  kind: Kind;
  level: string | null;
  date: string;
  attempts: number;
  assessed: number;
  status: string;
  reviews: number;
  skills: (Skill & { review: boolean })[];
};
export type Attempt = {
  id: string;
  num: number;
  status: string;
  date: string;
  submitted: boolean;
  report: Report | null;
};
export type Student = {
  id: string;
  unit: string;
  kind: Kind;
  attempts: Attempt[];
};
export type AttemptEvidence = {
  id: string;
  events: Ev[];
  log: Entry[];
  submitted: boolean;
  note: string;
  updated: string | null;
};
export type Gap = { unit: string; id: string; name: Text; count: number };
export type Overview = {
  cohort: Cohort;
  metrics: {
    students: number;
    attempts: number;
    assessed: number;
    reviews: number;
    improved: number;
    comparable: number;
  };
  distribution: Record<string, number>;
  labs: Record<string, { assessed: number; unmet: number; total: number }>;
  requirements: Gap[];
  skills: Gap[];
  mistakes: { id: string; count: number }[];
  students: StudentRow[];
};
export type EngineSummary = { source: "engine" | "local"; focus: Text | null };
