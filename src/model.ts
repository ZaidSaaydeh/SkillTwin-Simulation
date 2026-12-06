import { createContext, useContext } from "react";
export type Lang = "en" | "ar";
export type Text = { en: string; ar: string };
export type T = (en: string, ar: string) => string;
export const Locale = createContext<Lang>("en");
export function useT(): T {
  const l = useContext(Locale);
  return (en, ar) => (l === "ar" ? ar : en);
}
export type Act = (
  action: string,
  payload?: Record<string, unknown>,
  task?: string,
) => Promise<boolean>;
export const tasks: Record<string, string[]> = {
  it_u4: ["NET1", "NET2", "NET3", "NET4", "NET5"],
  bus_u3: ["CF", "BE", "RISK"],
};
export const titles: Record<string, [string, string]> = {
  NET1: ["Connect devices", "توصيل الأجهزة"],
  NET2: ["Configure addresses", "ضبط العناوين"],
  NET3: ["Test connectivity", "اختبار الاتصال"],
  NET4: ["Secure the office", "حماية المكتب"],
  NET5: ["Client review", "مراجعة العميل"],
  CF: ["Cash flow forecast", "توقع التدفق النقدي"],
  BE: ["Break-even analysis", "تحليل نقطة التعادل"],
  RISK: ["Financial risk decision", "قرار المخاطر المالية"],
};
export const instructions: Record<string, [string, string]> = {
  NET1: [
    "Wire the six office devices. Inspect your connections and explain your layout.",
    "صِل أجهزة المكتب الستة. افحص التوصيلات واشرح اختيارك.",
  ],
  NET2: [
    "Assign addresses on the 192.168.1.x network and set the office gateway.",
    "عيّن عناوين ضمن شبكة 192.168.1.x واضبط بوابة المكتب.",
  ],
  NET3: [
    "Inspect an endpoint, run the four test pairs and investigate failed connections.",
    "افحص جهازاً طرفياً ونفّذ الاختبارات الأربعة وتحقق من أسباب الفشل.",
  ],
  NET4: [
    "Manage the virtual firewall, accounts and access to the Accounts folder.",
    "أدر الجدار الناري والحسابات الافتراضية وصلاحيات مجلد الحسابات.",
  ],
  NET5: [
    "Inspect your installation and ask the office manager about future needs.",
    "راجع إعدادات الشبكة واسأل مدير المكتب عن الاحتياجات القادمة.",
  ],
  CF: [
    "Work from the café’s sales ledger to prepare a three-month cash forecast in JOD.",
    "استخدم سجل مبيعات المقهى لإعداد توقع نقدي لثلاثة أشهر بالدينار.",
  ],
  BE: [
    "Classify the costs, calculate a monthly threshold and compare it with expected sales.",
    "صنّف التكاليف واحسب نقطة التعادل الشهرية وقارنها بالمبيعات المتوقعة.",
  ],
  RISK: [
    "Revise your forecast for the late payment, explore an intervention and justify your choice.",
    "عدّل توقعاتك بعد تأخر الدفعة، واستكشف تدخلاً وبرّر اختيارك.",
  ],
};
export const prompts: Record<string, [string, string]> = {
  NET1: [
    "Why did you connect the devices this way?",
    "لماذا وصلت الأجهزة بهذه الطريقة؟",
  ],
  NET2: [
    "Explain your address and gateway choices.",
    "اشرح اختيار العناوين والبوابة.",
  ],
  NET3: ["What did your tests show?", "ماذا أظهرت اختباراتك؟"],
  NET4: [
    "How do your settings protect the office and match each group’s responsibilities?",
    "كيف تحمي إعداداتك المكتب وتناسب مسؤوليات كل مجموعة؟",
  ],
  NET5: [
    "Which improvement would you propose to the manager, and why?",
    "ما التحسين الذي تقترحه على المدير؟ ولماذا؟",
  ],
  CF: [
    "How could the owner use this cash forecast?",
    "كيف يستفيد المالك من توقعات التدفق النقدي؟",
  ],
  BE: [
    "What does break-even tell the owner, and what risk do Month 1 sales create?",
    "ماذا تخبر نقطة التعادل المالك؟ وما مخاطر مبيعات الشهر الأول؟",
  ],
  RISK: [
    "How does late payment affect cash, and which risk matters most?",
    "كيف يؤثر تأخر الدفع على السيولة؟ وأي مخاطر لها الأولوية؟",
  ],
};
export const mapping: Record<string, string[]> = {
  NET1: ["R1", "R6"],
  NET2: ["R2", "R9"],
  NET3: ["R3", "R4"],
  NET4: ["R5", "R10", "R11"],
  NET5: ["R7", "R8"],
  CF: ["R1", "R4", "R5"],
  BE: ["R2", "R3", "R7"],
  RISK: ["R6", "R8", "R9", "R10", "R11"],
};
export type Entry = {
  id: string;
  task: string;
  type: string;
  name?: string;
  text?: string;
  value?: unknown;
};
export type Ev = {
  id: string;
  seq: number;
  t: string;
  task: string;
  action: string;
  input: Record<string, unknown>;
  code: string;
  tone: string;
  detail: Record<string, unknown>;
  log: Entry[];
};
export type Skill = {
  id: string;
  name: Text;
  label_text: Text;
  label: string;
  verified: number;
  total: number;
};
export type Requirement = {
  skill?: string;
  id: string;
  criterion: string;
  description: Text;
  status: string;
  needs_teacher_review: boolean;
  evidence: { log_id: string; text: string }[];
};
export type Report = {
  practice_level: string;
  practice_level_note: Text;
  criteria: Record<
    string,
    {
      status: string;
      official_text: string;
      source: { file: string; page: number } | null;
    }
  >;
  skills: Skill[];
  requirements: Requirement[];
  recommended_exercises: { id: string; en: string; ar: string }[];
  integrity: { quotes_verified: boolean };
};
export type Feedback = {
  items: {
    text: string;
    origin: string;
    requirement_id: string;
    sources: {
      file?: string;
      source?: string;
      page?: number;
      chunk_id?: string;
    }[];
    guardrail?: { released?: boolean };
  }[];
};
export type Projection = {
  balances: number[];
  threshold: number | null;
  shortfall: number;
  contribution: number;
};
export type State = {
  links: string[][];
  ips: Record<string, string>;
  gateway: string;
  pings: Record<string, string>;
  security: {
    firewall: boolean;
    password: boolean;
    accounts: Record<string, string>;
    permission: string;
    group: string;
  };
  feedback: null | { links: number; successful: number; revision: number };
  networkRevision: number;
  data: {
    opening: number;
    fixed: number;
    price: number;
    variable: number;
    sales: number[];
    delay: number;
  };
  sheet: Record<string, (number | null)[]>;
  shortfall: number[];
  submittedCF: boolean;
  be: null | {
    contribution: number;
    units: number;
    below: number[];
    fixedClass: string;
    variableClass: string;
  };
  revised: number[] | null;
  decision: { id: string; text: string } | null;
  explored: { id: string; before: Projection; after: Projection } | null;
  calculator: { value: number } | null;
};
export type Session = {
  id: string;
  session: string;
  unit: string;
  num: number;
  lang: Lang;
  status: string;
  mission: string;
  rev: number;
  state: State;
  claims: Record<string, string>;
  progress: Record<string, string>;
  events: Ev[];
  eventCount: number;
  logCount: number;
  earlier: number;
  demo: boolean;
  demoStep?: number;
  hints: Record<string, Text & { requirement: string; level: number }>;
  report: Report | null;
  feedback: Feedback | null;
  feedbackLang?: Lang;
  feedbackError?: boolean;
  previous: { id: string; num: number; report: Report }[];
};
export type Summary = Pick<
  Session,
  "id" | "unit" | "num" | "status" | "mission" | "demo"
> & { updated: string };
export function labName(unit: string, t: T) {
  return unit === "it_u4"
    ? t("IT Networking", "شبكات الحاسوب")
    : t("Business Finance", "التمويل التجاري");
}
export function siteName(unit: string, t: T) {
  return unit === "it_u4"
    ? t("Nour Accounting Office", "مكتب نور للمحاسبة")
    : t("Café Yasmeen", "مقهى ياسمين");
}
export async function request<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch("/api/sim/" + path, {
    credentials: "same-origin",
    cache: "no-store",
    ...(body === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
    signal: AbortSignal.timeout(20000),
  }).catch(() => {
    throw Error("connection_lost");
  });
  const data = await res.json().catch(() => {
    throw Error("connection_lost");
  });
  if (!res.ok) throw Error(data.error || "storage_unavailable");
  return data;
}
