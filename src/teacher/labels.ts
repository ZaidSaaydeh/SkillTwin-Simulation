import type { T, Lang } from "../model";
import type { Kind } from "./types";
export function learnerName({ id, kind }: { id: string; kind: Kind }, t: T) {
  const short = kind === "seed" ? id.slice(-2) : id.slice(0, 8);
  return (
    (kind === "seed"
      ? t("Demo student", "طالب تجريبي")
      : kind === "guided"
        ? t("Guided demo", "عرض موجّه")
        : t("Learner", "متعلّم")) +
    " " +
    short
  );
}
export const levels = ["U", "P", "M", "D"];
export function dateOf(date: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}
export const mistakes: Record<string, [string, string]> = {
  topology: ["Incomplete or incorrect topology", "مخطط شبكة ناقص أو غير صحيح"],
  addressing: ["Incorrect IP configuration", "إعداد IP غير صحيح"],
  connectivity: ["Failed connectivity test", "اختبار اتصال غير ناجح"],
  unsafe: ["Unsafe security action", "إجراء أمني غير آمن"],
  break_even: ["Break-even calculation gap", "فجوة في حساب نقطة التعادل"],
  cash_flow: ["Cash flow calculation gap", "فجوة في حساب التدفق النقدي"],
  interpretation: [
    "Financial interpretation gap",
    "فجوة في تفسير النتائج المالية",
  ],
  justification: ["Decision justification gap", "فجوة في تبرير القرار"],
};
