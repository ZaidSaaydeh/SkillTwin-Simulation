import type { T } from "./model";
const words: Record<string, [string, string]> = {
  connection_lost: [
    "Connection interrupted. Your draft is retained. Retry the pending save.",
    "انقطع الاتصال. تم الاحتفاظ بالمسودة. أعد محاولة الحفظ المعلّق.",
  ],
  CREATED: ["Briefing", "الإحاطة"],
  ACTIVE: ["In practice", "قيد التدريب"],
  REVIEW: ["In review", "قيد المراجعة"],
  SUBMITTED: ["Submitted", "تم الإرسال"],
  ASSESSING: ["Assessing evidence", "تقييم الأدلة"],
  ASSESSED: ["Assessed", "تم التقييم"],
  ASSESSMENT_FAILED: ["Assessment unavailable", "التقييم غير متاح"],
  NOT_STARTED: ["Not started", "لم تبدأ"],
  IN_PROGRESS: ["In progress", "قيد التنفيذ"],
  COMPLETED: ["Completed", "مكتملة"],
  NEEDS_REVIEW: ["Revisit", "تحتاج مراجعة"],
  VERIFIED: ["Verified", "متحقق"],
  PARTIAL: ["Partial evidence", "أدلة جزئية"],
  CONTRADICTED: ["Contradicted", "متعارض"],
  cable_added: ["Cable connected", "تم توصيل الكابل"],
  cable_removed: ["Cable removed", "تمت إزالة الكابل"],
  duplicate_link: [
    "These devices already have a cable.",
    "يوجد كابل بين الجهازين بالفعل.",
  ],
  missing_link: [
    "This cable is no longer present.",
    "هذا الكابل غير موجود الآن.",
  ],
  self_link: ["Choose two different devices.", "اختر جهازين مختلفين."],
  outside_subnet: [
    "Address outside the office subnet",
    "العنوان خارج شبكة المكتب",
  ],
  duplicate_address: ["Address conflict detected", "تعارض في العناوين"],
  no_address: ["Endpoint has no address", "جهاز طرفي بلا عنوان"],
  gateway_mismatch: [
    "Gateway differs from the router address",
    "البوابة تختلف عن عنوان الراوتر",
  ],
  ip_applied: ["IP configuration applied", "تم تطبيق إعدادات IP"],
  ipconfig: ["Network configuration inspected", "تم فحص إعدادات الشبكة"],
  ping_reply: ["Reply received", "تم استلام الرد"],
  no_path: ["No forwarding path", "لا يوجد مسار اتصال"],
  invalid_ip: [
    "Enter four IPv4 octets between 0 and 255.",
    "أدخل أربعة مقاطع IPv4 بين 0 و255.",
  ],
  invalid_command: [
    "Use ipconfig or ping followed by an endpoint name.",
    "استخدم ipconfig أو ping متبوعاً باسم جهاز طرفي.",
  ],
  enable_firewall: ["Firewall enabled", "تم تشغيل الجدار الناري"],
  disable_firewall: ["Firewall disabled", "تم إيقاف الجدار الناري"],
  set_admin_password: [
    "Virtual admin credential changed",
    "تم تغيير اعتماد المدير الافتراضي",
  ],
  keep_default_admin_password: [
    "Default admin credential retained",
    "تم الإبقاء على اعتماد المدير الافتراضي",
  ],
  create_user_accounts: [
    "Account assigned to group",
    "تم إسناد الحساب للمجموعة",
  ],
  set_folder_permissions: [
    "Group permissions applied",
    "تم تطبيق صلاحيات المجموعة",
  ],
  set_permissions_everyone_full_control: [
    "Everyone granted full control",
    "مُنح الجميع تحكماً كاملاً",
  ],
  test_access: ["Preview access", "معاينة الوصول"],
  access_test: ["Folder access tested", "تم اختبار الوصول للمجلد"],
  already_assigned: [
    "This account already belongs to that group.",
    "الحساب مرتبط بهذه المجموعة بالفعل.",
  ],
  collect_user_feedback: [
    "Client feedback received",
    "تم استلام ملاحظات العميل",
  ],
  calculated: ["Calculation saved", "تم حفظ الحساب"],
  cell_saved: ["Worksheet cell saved", "تم حفظ الخلية"],
  forecast_filed: ["Forecast filed", "تم تسجيل التوقعات"],
  threshold_filed: [
    "Break-even calculation filed",
    "تم تسجيل حساب نقطة التعادل",
  ],
  revised_filed: ["Revised forecast filed", "تم تسجيل التوقعات المعدلة"],
  projection_run: ["Intervention projected", "تم احتساب أثر التدخل"],
  decision_filed: ["Final decision recorded", "تم تسجيل القرار النهائي"],
  nonpositive_contribution: [
    "Contribution cannot cover fixed costs at this rate",
    "لا تغطي المساهمة التكاليف الثابتة بهذا المعدل",
  ],
  divide_zero: ["Division by zero is undefined.", "القسمة على صفر غير معرّفة."],
  revise_first: [
    "File the revised forecast first.",
    "سجّل التوقعات المعدلة أولاً.",
  ],
  explore_first: [
    "Explore this intervention before committing.",
    "استكشف التدخل قبل اعتماده.",
  ],
  hint_opened: ["Hint opened", "تم فتح التلميح"],
  hint_reopened: ["Hint reopened", "أعيد فتح التلميح"],
  explanation_saved: ["Explanation saved", "تم حفظ الشرح"],
  mission_opened: ["Mission opened", "تم فتح المهمة"],
  mission_completed: ["Mission marked complete", "تم تحديد المهمة كمكتملة"],
  submitted: ["Evidence submitted", "تم إرسال الأدلة"],
  review_ready: ["Ready for review", "جاهز للمراجعة"],
  language_saved: ["Language updated", "تم تحديث اللغة"],
  feedback_requested: ["Feedback requested", "تم طلب الملاحظات"],
  stale_revision: [
    "The attempt changed in another tab. Its latest state is now loaded.",
    "تغيّرت المحاولة في تبويب آخر. تم تحميل آخر تحديث.",
  ],
  attempt_frozen: [
    "This attempt has already been submitted.",
    "هذه المحاولة مرسلة بالفعل.",
  ],
  invalid_input: [
    "Check the required values and try again.",
    "تحقق من القيم المطلوبة وأعد المحاولة.",
  ],
  write_text: [
    "Enter an explanation of up to 2,000 characters.",
    "اكتب شرحاً لا يتجاوز 2000 حرف.",
  ],
  missing_attempt: [
    "This attempt is unavailable in this browser session.",
    "المحاولة غير متاحة في جلسة المتصفح الحالية.",
  ],
  newer_attempt: [
    "A newer attempt is available in your history.",
    "توجد محاولة أحدث في السجل.",
  ],
  review_first: [
    "Review the attempt before submitting.",
    "راجع المحاولة قبل إرسالها.",
  ],
  storage_unavailable: [
    "Saving is unavailable. Retry when the connection returns.",
    "الحفظ غير متاح. أعد المحاولة بعد عودة الاتصال.",
  ],
  enter_mission: [
    "Open the mission before changing its settings.",
    "افتح المهمة قبل تغيير إعداداتها.",
  ],
  demo_only: [
    "Use the guided controls in this demonstration.",
    "استخدم أدوات العرض الموجّه.",
  ],
};
export function label(code: string, t: T) {
  return words[code]
    ? t(...words[code])
    : t(
        "Request could not be completed. Try again.",
        "تعذر إكمال الطلب. أعد المحاولة.",
      );
}
