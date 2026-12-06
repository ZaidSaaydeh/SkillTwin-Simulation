import React from "react";
import { Activity, ChartColumn, Flag, Lightbulb, Users } from "lucide-react";
import { useT, labName, type Lang } from "../model";
import { Metric } from "../shared";
import type { EngineSummary, Gap, Overview, StudentRow } from "./types";
import { learnerName, levels, mistakes } from "./labels";

export function TeacherOverview({ data }: { data: Overview }) {
  const t = useT(),
    m = data.metrics;
  const tiles = [
    [t("Learners", "المتعلّمون"), m.students],
    [t("Attempts", "المحاولات"), m.attempts],
    [t("Assessed attempts", "المحاولات المقيّمة"), m.assessed],
    [t("Items flagged for review", "عناصر تحتاج إلى مراجعة"), m.reviews],
    [
      t("Learners who improved", "متعلّمون تحسّن مستواهم"),
      m.comparable ? `${m.improved} / ${m.comparable}` : "—",
    ],
  ] as const;
  return (
    <section
      aria-label={t("Teacher overview", "نظرة عامة للمعلم")}
      className="teacher-metrics"
    >
      {tiles.map(([name, value]) => (
        <Metric key={name} name={name} value={value} />
      ))}
    </section>
  );
}

function Gaps({
  items,
  lang,
  heading,
}: {
  items: Gap[];
  lang: Lang;
  heading: string;
}) {
  const t = useT();
  return (
    <section className="panel teacher-panel">
      <h3>{heading}</h3>
      {items.length ? (
        <ol className="teacher-ranked">
          {items.slice(0, 5).map((item) => (
            <li key={item.unit + item.id}>
              <span>
                <b>{item.name[lang]}</b>
                <small>
                  {labName(item.unit, t)} · {item.id}
                </small>
              </span>
              <strong>{item.count}</strong>
            </li>
          ))}
        </ol>
      ) : (
        <p>
          {t(
            "No gaps recorded in the latest assessments.",
            "لا توجد فجوات مسجلة في أحدث التقييمات.",
          )}
        </p>
      )}
    </section>
  );
}

export function ClassSummaryPanel({
  data,
  lang,
  engine,
}: {
  data: Overview;
  lang: Lang;
  engine: Record<string, EngineSummary>;
}) {
  const t = useT();
  const sorted = Object.entries(data.labs)
    .filter(([, lab]) => lab.total > 0)
    .sort(([, a], [, b]) => b.unmet / b.total - a.unmet / a.total);
  const highest = sorted.length ? sorted[0][1].unmet / sorted[0][1].total : 0;
  const hardest =
    highest > 0
      ? sorted.filter(([, entry]) => entry.unmet / entry.total === highest)
      : [];
  return (
    <div className="teacher-insights">
      <section className="panel teacher-panel">
        <h3>
          <ChartColumn size={18} />
          {t("Class performance summary", "ملخص أداء الصف")}
        </h3>
        <p className="teacher-caption">
          {t(
            "Local aggregation of the latest assessed attempt per learner.",
            "تجميع محلي لآخر محاولة مقيّمة لكل متعلّم.",
          )}
        </p>
        <ul className="teacher-levels">
          {levels.map((level) => (
            <li key={level}>
              <b>{level}</b>
              <meter
                aria-label={
                  t("Learners at level", "متعلّمون في المستوى") + " " + level
                }
                value={data.distribution[level]}
                max={Math.max(1, data.metrics.students)}
              />
              <span>{data.distribution[level]}</span>
            </li>
          ))}
        </ul>
        <p className="teacher-caption">
          {t(
            "U, P, M and D are formative practice levels.",
            "U وP وM وD مستويات تدريب تكوينية.",
          )}
        </p>
        {hardest.length > 0 && (
          <p>
            <b>
              {t(
                "Highest share of unmet requirements",
                "أعلى نسبة متطلبات غير مستوفاة",
              )}
            </b>
            <br />
            {hardest
              .map(
                ([unit, lab]) =>
                  labName(unit, t) +
                  " · " +
                  Math.round((lab.unmet / lab.total) * 100) +
                  "%",
              )
              .join(" / ")}
          </p>
        )}
      </section>
      <Gaps
        items={data.skills}
        lang={lang}
        heading={t("Most common skill gaps", "أبرز الفجوات المهارية")}
      />
      <Gaps
        items={data.requirements}
        lang={lang}
        heading={t(
          "Most common unmet requirements",
          "أبرز المتطلبات غير المستوفاة",
        )}
      />
      <section className="panel teacher-panel">
        <h3>
          <Activity size={18} />
          {t("Common mistakes", "الأخطاء الشائعة")}
        </h3>
        <p className="teacher-caption">
          {t(
            "Assessed attempts with each recorded issue or unmet requirement. Each category counts once per attempt.",
            "المحاولات المقيّمة التي ظهرت فيها المشكلة أو لم تحقق المتطلب. تُحتسب كل فئة مرة واحدة لكل محاولة.",
          )}
        </p>
        {data.mistakes.length ? (
          <ol className="teacher-ranked">
            {data.mistakes.map((row) => (
              <li key={row.id}>
                <span>{t(...mistakes[row.id])}</span>
                <strong>{row.count}</strong>
              </li>
            ))}
          </ol>
        ) : (
          <p>
            {t(
              "No issues recorded in assessed attempts.",
              "لا توجد مشكلات مسجلة في المحاولات المقيّمة.",
            )}
          </p>
        )}
      </section>
      <section className="panel teacher-panel teacher-wide">
        <h3>
          <Lightbulb size={18} />
          {t("Suggested next teaching focus", "محور التدريس التالي المقترح")}
        </h3>
        {sorted.length === 0 ? (
          <p>
            {t(
              "Teaching focus appears after an assessment.",
              "يظهر محور التدريس بعد إجراء تقييم.",
            )}
          </p>
        ) : (
          <div className="teacher-focus">
            {sorted.map(([unit]) => {
              const remote = engine[unit],
                local = data.requirements.find((row) => row.unit === unit);
              return (
                <div key={unit}>
                  <b>{labName(unit, t)}</b>
                  <small>
                    {remote?.source === "engine"
                      ? t("Engine class summary", "ملخص الصف من المحرك")
                      : t(
                          "Class insight from recorded evidence",
                          "استنتاج صفي من الأدلة المسجلة",
                        )}
                  </small>
                  <p>
                    {remote?.source === "engine"
                      ? (remote.focus?.[lang] ??
                        t(
                          "All recorded requirements were met.",
                          "تم استيفاء جميع المتطلبات المسجلة.",
                        ))
                      : local
                        ? `${local.name[lang]} · ${local.count} ${t("learners with an unmet requirement", "متعلّمون لديهم متطلب غير مستوفى")}`
                        : t(
                            "All recorded requirements were met.",
                            "تم استيفاء جميع المتطلبات المسجلة.",
                          )}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export function SkillHeatmap({
  students,
  lang,
  unit,
  openStudent,
}: {
  openStudent: (id: string) => void;
  students: StudentRow[];
  lang: Lang;
  unit: string;
}) {
  const t = useT();
  const rows = students.filter((s) => s.unit === unit && s.skills.length > 0);
  const columns = [
    ...new Map(
      rows.flatMap((s) => s.skills.map((skill) => [skill.id, skill] as const)),
    ).values(),
  ];
  return (
    <section className="panel teacher-panel">
      <h3>
        <Users size={18} />
        {t("Skill heatmap", "الخريطة الحرارية للمهارات")} · {labName(unit, t)}
      </h3>
      {!rows.length ? (
        <p>
          {t(
            "There are no assessed learners for this lab in the current selection.",
            "لا يوجد متعلّمون مقيّمون في هذا المختبر ضمن التحديد الحالي.",
          )}
        </p>
      ) : (
        <>
          <table className="teacher-heat-table">
            <thead>
              <tr>
                <th scope="col">{t("Learner", "المتعلّم")}</th>
                {columns.map((skill) => (
                  <th scope="col" key={skill.id}>
                    {skill.name[lang]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    <a
                      href="#teacher-directory"
                      onClick={(e) => {
                        e.preventDefault();
                        openStudent(row.id);
                      }}
                    >
                      {learnerName(row, t)}
                    </a>
                  </th>
                  {columns.map((col) => {
                    const skill = row.skills.find(
                      (skill) => skill.id === col.id,
                    );
                    return (
                      <td key={col.id}>
                        <span
                          className={"teacher-skill " + (skill?.label ?? "")}
                        >
                          <span>{skill?.label_text[lang] ?? "—"}</span>
                          {skill?.review && (
                            <small>
                              <Flag size={12} />
                              {t("Needs review", "بحاجة إلى مراجعة")}
                            </small>
                          )}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="teacher-heat-cards">
            {rows.map((row) => (
              <article key={row.id}>
                <h4>
                  <a
                    href="#teacher-directory"
                    onClick={(e) => {
                      e.preventDefault();
                      openStudent(row.id);
                    }}
                  >
                    {learnerName(row, t)}
                  </a>
                </h4>
                <dl>
                  {row.skills.map((skill) => (
                    <div key={skill.id}>
                      <dt>{skill.name[lang]}</dt>
                      <dd className={"teacher-skill " + skill.label}>
                        {skill.label_text[lang]}
                        {skill.review && (
                          <small>{t("Needs review", "بحاجة إلى مراجعة")}</small>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
