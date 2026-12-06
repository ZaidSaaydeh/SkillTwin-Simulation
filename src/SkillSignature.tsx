import React, { useState } from "react";
import { Flag, Hexagon } from "lucide-react";
import { useT, type Lang, type Report } from "./model";
import { label } from "./language";
export function SkillSignature({
  report,
  lang,
}: {
  report: Report | null;
  lang: Lang;
}) {
  const t = useT(),
    [selected, setSelected] = useState("");
  const skills = report?.skills ?? [],
    active = skills.find((s) => s.id === selected) ?? skills[0];
  const requirements =
    report?.requirements.filter((req) => req.skill === active?.id) ?? [];
  return (
    <section className="panel signature">
      <h3>
        <Hexagon size={21} />
        {t("Skill Signature", "بصمة المهارات")}
      </h3>
      {!active ? (
        <p>
          {t("No assessed skills are available.", "لا تتوفر مهارات مقيّمة بعد.")}
        </p>
      ) : (
        <>
          <p>
            {t(
              "Select a skill to inspect the evidence behind its result.",
              "اختر مهارة لفحص الأدلة وراء نتيجتها.",
            )}
          </p>
          <div
            className="skill-modules"
            role="group"
            aria-label={t("Assessed skills", "المهارات المقيّمة")}
          >
            {skills.map((skill) => (
              <button
                type="button"
                key={skill.id}
                aria-pressed={skill.id === active.id}
                onClick={() => setSelected(skill.id)}
              >
                <span className="skill-glyph" aria-hidden="true">
                  {skill.verified}
                </span>
                <span>
                  {skill.name[lang]}
                  <small>
                    {skill.label_text[lang]} ·{" "}
                    <bdi>
                      {skill.verified}/{skill.total}
                    </bdi>
                  </small>
                </span>
              </button>
            ))}
          </div>
          <div className="signature-detail" aria-live="polite">
            <h4>{active.name[lang]}</h4>
            {requirements.length ? (
              requirements.map((req) => (
                <details key={req.id}>
                  <summary>
                    <bdi>{req.id}</bdi> · {req.description[lang]}{" "}
                    <em className={"status " + req.status}>
                      {label(req.status, t)}
                    </em>
                    {req.needs_teacher_review && (
                      <span className="teacher-flag">
                        <Flag size={13} />
                        {t("Review requested", "مطلوب مراجعة")}
                      </span>
                    )}
                  </summary>
                  {req.evidence.length ? (
                    req.evidence.map((e, i) => (
                      <blockquote key={i}>
                        <bdi>{e.log_id}</bdi>
                        <p dir="auto">{e.text}</p>
                      </blockquote>
                    ))
                  ) : (
                    <p>
                      {t(
                        "No evidence lines cited for this requirement.",
                        "لم يُذكر دليل لهذا المتطلب.",
                      )}
                    </p>
                  )}
                </details>
              ))
            ) : (
              <p>
                {t(
                  "Requirement links are unavailable in this report.",
                  "لا تتوفر روابط المتطلبات في هذا التقرير.",
                )}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
export function AttemptHistory({
  items,
}: {
  items: { num: number; report: Report | null }[];
}) {
  const t = useT();
  return (
    <div className="history-strip">
      <h4>{t("Chronological progress", "التقدم عبر المحاولات")}</h4>
      <ol>
        {[...items]
          .sort((a, b) => a.num - b.num)
          .map((item) => (
            <li key={item.num}>
              <small>
                {t("Attempt", "المحاولة")} {item.num}
              </small>
              <strong>
                {item.report?.practice_level ?? t("Unassessed", "غير مقيّمة")}
              </strong>
            </li>
          ))}
      </ol>
    </div>
  );
}
