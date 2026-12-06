import React from "react";
import {
  FileCheck2,
  RotateCcw,
  ArrowRight,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";
import { useT, tasks, titles, type Session, type Act } from "./model";
import { Evidence, Metric } from "./shared";
import { SkillSignature, AttemptHistory } from "./SkillSignature";
import { label } from "./language";
export function Review({ s, act }: { s: Session; act: Act }) {
  const t = useT();
  return (
    <>
      <section className="panel">
        <h2>{t("Review your attempt", "راجع محاولتك")}</h2>
        <p>
          {t(
            "Check your recorded work and explanations. You can submit an incomplete attempt for feedback.",
            "تحقق من عملك وشروحاتك المسجلة. يمكنك إرسال محاولة غير مكتملة للحصول على الملاحظات.",
          )}
        </p>
        <div className="review-list">
          {tasks[s.unit].map((id) => (
            <div key={id}>
              <strong>
                {id} · {t(...titles[id])}
              </strong>
              <span>{label(s.progress[id], t)}</span>
              <p dir="auto">
                {s.claims[id] ||
                  t("No explanation recorded", "لم يتم تسجيل شرح")}
              </p>
              {!s.demo && (
                <button onClick={() => act("enter", {}, id)}>
                  {t("Return to mission", "العودة للمهمة")}
                </button>
              )}
            </div>
          ))}
        </div>
        <button className="primary" onClick={() => act("submit")}>
          <FileCheck2 size={18} />
          {t("Submit recorded evidence", "إرسال الأدلة المسجلة")}
        </button>
      </section>
      <Evidence s={s} full />
    </>
  );
}
export function ReportView({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    r = s.report,
    previous = s.previous[0];
  if (!r)
    return (
      <section className="panel assessment-state" role="status">
        {s.status === "ASSESSMENT_FAILED" ? (
          <AlertTriangle size={38} />
        ) : (
          <LoaderCircle className="spin" size={38} />
        )}
        <h2>{label(s.status, t)}</h2>
        <p>
          {s.status === "ASSESSMENT_FAILED"
            ? t(
                "Your evidence is saved. The assessment service could not return a report. Retry the same submission when it is available.",
                "تم حفظ أدلتك. تعذر الحصول على تقرير من خدمة التقييم. أعد إرسال المحاولة المحفوظة عند توفر الخدمة.",
              )
            : t(
                "The engine is checking your submitted evidence. You can leave this page and return to the saved attempt.",
                "يفحص المحرك الأدلة المرسلة. يمكنك مغادرة الصفحة والعودة إلى المحاولة المحفوظة.",
              )}
        </p>
        {s.status === "ASSESSMENT_FAILED" && (
          <div className="chips">
            <button className="primary" onClick={() => act("retry_assessment")}>
              {t("Retry assessment", "إعادة محاولة التقييم")}
            </button>
            <button onClick={() => act("new_attempt")}>
              {t("Start another attempt", "بدء محاولة أخرى")}
            </button>
          </div>
        )}
        <p>
          {s.logCount} {t("recorded evidence entries", "إدخال أدلة مسجل")}
        </p>
      </section>
    );
  return (
    <>
      <section className="report-hero">
        <div>
          <span className="eyebrow">
            {t("Skill readiness report", "تقرير الاستعداد المهاري")}
          </span>
          <h2>{t("Your practice, made visible.", "تدريبك أصبح واضحاً.")}</h2>
          <p>{r.practice_level_note[s.lang]}</p>
        </div>
        <div className="practice-level">
          <small>{t("Practice level", "مستوى التدريب")}</small>
          <b>{r.practice_level}</b>
        </div>
      </section>
      <SkillSignature report={r} lang={s.lang} />
      <section className="panel">
        <h3>{t("Skills and progress", "المهارات والتقدم")}</h3>
        <div className="skills">
          {r.skills.map((sk) => (
            <div key={sk.id}>
              <strong>{sk.name[s.lang]}</strong>
              <span>{sk.label_text[s.lang]}</span>
              <progress value={sk.verified} max={sk.total} />
              <small>
                {sk.verified}/{sk.total}{" "}
                {t("requirements verified", "متطلبات متحققة")}
                {previous &&
                  " · " +
                    t("Previous", "السابق") +
                    " " +
                    (previous.report.skills.find((x) => x.id === sk.id)
                      ?.verified ?? "—") +
                    "/" +
                    sk.total}
              </small>
            </div>
          ))}
        </div>
        <AttemptHistory items={[...s.previous, { num: s.num, report: r }]} />
        {previous && (
          <div className="report-compare">
            <table>
              <caption>
                {t("Side-by-side assessment", "المقارنة جنباً إلى جنب")}
              </caption>
              <thead>
                <tr>
                  <th>{t("Skill", "المهارة")}</th>
                  <th>
                    {t("Attempt", "المحاولة")} {previous.num}
                  </th>
                  <th>
                    {t("Attempt", "المحاولة")} {s.num}
                  </th>
                </tr>
              </thead>
              <tbody>
                {r.skills.map((sk) => {
                  const old = previous.report.skills.find(
                    (x) => x.id === sk.id,
                  );
                  return (
                    <tr key={sk.id}>
                      <th>{sk.name[s.lang]}</th>
                      <td>{old ? old.verified + "/" + old.total : "—"}</td>
                      <td>
                        {sk.verified}/{sk.total}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {previous && (
          <p>
            {t("Practice level comparison", "مقارنة مستوى التدريب")} ·{" "}
            {previous.report.practice_level} → {r.practice_level}
          </p>
        )}
        <button className="primary" onClick={() => act("new_attempt")}>
          <RotateCcw size={16} />
          {t(
            s.demo
              ? "Run corrective practice"
              : "Start another practice attempt",
            s.demo ? "بدء التدريب التصحيحي" : "بدء محاولة تدريب جديدة",
          )}
        </button>
      </section>
      <section className="panel">
        <h3>
          {t("Feedback from the assessment engine", "ملاحظات محرك التقييم")}
        </h3>
        {s.feedbackError ? (
          <>
            <p>
              {t(
                "Feedback is temporarily unavailable. Your assessment report is saved.",
                "الملاحظات غير متاحة مؤقتاً. تم حفظ تقرير التقييم.",
              )}
            </p>
            <button onClick={() => act("retry_feedback")}>
              {t("Retry feedback", "إعادة طلب الملاحظات")}
            </button>
          </>
        ) : !s.feedback || s.feedbackLang !== s.lang ? (
          <p>
            <LoaderCircle className="spin" size={16} />
            {t("Retrieving feedback…", "جارٍ استرجاع الملاحظات…")}
          </p>
        ) : s.feedback.items.length === 0 ? (
          <p>
            {t(
              "The engine returned no corrective feedback for this attempt.",
              "لم يُرجع المحرك ملاحظات تصحيحية لهذه المحاولة.",
            )}
          </p>
        ) : (
          s.feedback.items.map((f, i) => (
            <article className="feedback-card" key={i}>
              <small>
                {f.requirement_id} ·{" "}
                {f.origin === "template"
                  ? t("Reviewed template", "قالب مراجع")
                  : t("Generated and verified", "مولّد ومتحقق")}
              </small>
              <p dir="auto">{f.text}</p>
              <small>
                {f.sources
                  .map(
                    (src) =>
                      (src.file || src.source || src.chunk_id || "") +
                      " · " +
                      t("page", "صفحة") +
                      " " +
                      src.page,
                  )
                  .join(" / ")}
              </small>
              {f.guardrail && (
                <small>
                  {t("Verification release", "الإتاحة بعد التحقق")} ·{" "}
                  {String(f.guardrail.released ?? false)}
                </small>
              )}
            </article>
          ))
        )}
      </section>
      <section className="panel">
        <h3>{t("Requirement evidence", "أدلة المتطلبات")}</h3>
        {r.requirements.map((q) => (
          <details className="requirement" key={q.id}>
            <summary>
              <b>{q.id}</b>
              <span>{q.description[s.lang]}</span>
              <em className={"status " + q.status}>{label(q.status, t)}</em>
            </summary>
            {q.needs_teacher_review && (
              <p className="warning-text">
                {t(
                  "Teacher review requested by the engine.",
                  "طلب المحرك مراجعة المعلم.",
                )}
              </p>
            )}
            {q.evidence.map((e, i) => (
              <blockquote key={i}>
                <b>{e.log_id}</b>
                <p dir="auto">{e.text}</p>
              </blockquote>
            ))}
            <p>
              {q.criterion} · {r.criteria[q.criterion]?.official_text}
            </p>
            {r.criteria[q.criterion]?.source && (
              <small>
                {r.criteria[q.criterion].source?.file} · {t("page", "صفحة")}{" "}
                {r.criteria[q.criterion].source?.page}
              </small>
            )}
          </details>
        ))}
      </section>
      {r.recommended_exercises.length > 0 && (
        <section className="panel">
          <h3>{t("Recommended exercises", "التمارين المقترحة")}</h3>
          <ul>
            {r.recommended_exercises.map((x) => (
              <li key={x.id}>{x[s.lang]}</li>
            ))}
          </ul>
          <p>
            {t(
              "These engine suggestions can guide your next practice in the available office or café scenario.",
              "تساعدك اقتراحات المحرك في التدريب التالي ضمن سيناريو المكتب أو المقهى المتاح.",
            )}
          </p>
          <button onClick={() => act("new_attempt")}>
            {t("Practice again", "تدرّب مجدداً")}
            <ArrowRight size={16} />
          </button>
        </section>
      )}
      <Evidence s={s} full />
    </>
  );
}
