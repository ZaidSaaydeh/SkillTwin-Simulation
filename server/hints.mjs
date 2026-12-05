import requirements from "./requirements.json" with { type: "json" };
import { check } from "./common.mjs";
export const mapping = {
  NET1: ["R1", "R6"],
  NET2: ["R2", "R9"],
  NET3: ["R3", "R4"],
  NET4: ["R5", "R10", "R11"],
  NET5: ["R7", "R8"],
  CF: ["R1", "R4", "R5"],
  BE: ["R2", "R3", "R7"],
  RISK: ["R6", "R8", "R9", "R10", "R11"],
};
const tips = {
  NET1: [
    "Trace each cable to its other end.",
    "تتبّع كل كابل إلى طرفه الآخر.",
    "Consider the role of each device in the office.",
    "فكر في دور كل جهاز في المكتب.",
  ],
  NET2: [
    "Inspect each assigned address and the office gateway.",
    "افحص عنوان كل جهاز وبوابة المكتب.",
    "Compare the host part and network part across devices.",
    "قارن جزء المضيف وجزء الشبكة بين الأجهزة.",
  ],
  NET3: [
    "Inspect the source settings before testing a destination.",
    "افحص إعدادات المصدر قبل اختبار الوجهة.",
    "Trace the physical path, check both addresses, then repeat the same test.",
    "تتبّع المسار وافحص العنوانين ثم أعد الاختبار نفسه.",
  ],
  NET4: [
    "Consider who needs to change the network or read the accounts folder.",
    "فكر بمن يحتاج إلى تعديل الشبكة أو قراءة مجلد الحسابات.",
    "Use the access preview after you apply a group permission.",
    "جرّب معاينة الوصول بعد تطبيق صلاحية المجموعة.",
  ],
  NET5: [
    "Ask the office manager about the next change in their workplace.",
    "اسأل مدير المكتب عن التغيير القادم في العمل.",
    "Connect one proposed change to a specific need from the conversation.",
    "اربط تغييراً مقترحاً بحاجة محددة من المحادثة.",
  ],
  CF: [
    "Follow the money received and paid each month.",
    "تتبّع ما قُبض وما دُفع كل شهر.",
    "Carry the closing balance forward to the next opening balance.",
    "انقل الرصيد الختامي ليصبح الرصيد الافتتاحي للشهر التالي.",
  ],
  BE: [
    "Separate costs that vary with cups sold from monthly commitments.",
    "ميّز التكاليف المرتبطة بعدد الأكواب عن الالتزامات الشهرية.",
    "Compare the units needed to cover costs with each month’s expected sales.",
    "قارن عدد الأكواب اللازمة لتغطية التكاليف بمبيعات كل شهر.",
  ],
  RISK: [
    "Trace when the customer’s cash actually arrives.",
    "تتبّع وقت وصول دفعة العميل فعلياً.",
    "Compare the first month and the later cost of one intervention.",
    "قارن أثر التدخل في الشهر الأول بتكلفته اللاحقة.",
  ],
};
export function hintFor(unit, t, id, level) {
  check(mapping[t]?.includes(id) && [1, 2, 3].includes(level), "invalid_hint");
  const r = requirements[unit][id],
    x = tips[t];
  const options = [...r.hints];
  for (const h of [{ en: x[0], ar: x[1] }, r.name, { en: x[2], ar: x[3] }])
    if (options.length < 3) options.push(h);
  return { requirement: id, level, ...options[level - 1] };
}
