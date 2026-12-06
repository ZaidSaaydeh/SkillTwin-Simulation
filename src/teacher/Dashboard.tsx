import React, { useEffect, useState } from "react";
import {
  Flag,
  GraduationCap,
  RefreshCw,
  Search,
  UserRound,
} from "lucide-react";
import { labName, request, useT, type Lang } from "../model";
import { label } from "../language";
import { dateOf, learnerName, levels } from "./labels";
import { ClassSummaryPanel, SkillHeatmap, TeacherOverview } from "./Overview";
import { StudentDetailPanel } from "./StudentDetail";
import type { Cohort, EngineSummary, Overview, Student } from "./types";
import "./teacher.css";

export function DemoRoleToggle({
  view,
  setView,
}: {
  view: "student" | "teacher";
  setView: (role: "student" | "teacher") => void;
}) {
  const t = useT();
  return (
    <div
      className="role-toggle"
      role="group"
      aria-label={t("Demo view", "وضع العرض")}
      data-testid="role-toggle"
    >
      <button
        aria-pressed={view === "student"}
        onClick={() => setView("student")}
      >
        <UserRound size={15} />
        {t("Student", "طالب")}
      </button>
      <button
        aria-pressed={view === "teacher"}
        onClick={() => setView("teacher")}
      >
        <GraduationCap size={16} />
        {t("Teacher", "معلم")}
      </button>
    </div>
  );
}

export function TeacherDashboardShell({ lang }: { lang: Lang }) {
  const t = useT();
  const [cohort, setCohort] = useState<Cohort>("practice"),
    [data, setData] = useState<Overview | null>(null),
    [engine, setEngine] = useState<Record<string, EngineSummary>>({});
  const [query, setQuery] = useState(""),
    [unit, setUnit] = useState("all"),
    [level, setLevel] = useState("all"),
    [review, setReview] = useState(false);
  const [selected, select] = useState<string | null>(null),
    [student, setStudent] = useState<Student | null>(null),
    [error, setError] = useState(""),
    [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setData(null);
    setEngine({});
    setError("");
    void request<Overview>("teacher?cohort=" + cohort).then(
      (result) => {
        if (!active) return;
        setData(result);
        for (const [unit, lab] of Object.entries(result.labs)) {
          if (lab.assessed === 0) continue;
          void request<EngineSummary>(
            "teacher/engine-summary?cohort=" + cohort + "&unit=" + unit,
          ).then(
            (value) => {
              if (active) setEngine((state) => ({ ...state, [unit]: value }));
            },
            () => {
              /* The saved assessment aggregation remains available. */
            },
          );
        }
      },
      () => {
        if (active) setError("overview");
      },
    );
    return () => {
      active = false;
    };
  }, [cohort, version]);
  useEffect(() => {
    if (!selected) return;
    let active = true;
    setStudent(null);
    setError("");
    void request<Student>("teacher/students/" + selected).then(
      (value) => {
        if (active) setStudent(value);
      },
      () => {
        if (active) setError("student");
      },
    );
    return () => {
      active = false;
    };
  }, [selected, version]);
  const [section, setSection] = useState("overview");
  function jump(id: string) {
    setSection(id);
    const element = document.getElementById("teacher-" + id);
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "start" });
  }
  function openStudent(id: string) {
    select(id);
    window.scrollTo(0, 0);
  }
  function back() {
    select(null);
    setStudent(null);
    setError("");
  }
  function changeCohort(value: Cohort) {
    back();
    setCohort(value);
    setQuery("");
    setUnit("all");
    setLevel("all");
    setReview(false);
  }
  if (selected)
    return (
      <main id="main" className="teacher-shell">
        {student?.id === selected ? (
          <StudentDetailPanel
            key={student.id}
            student={student}
            lang={lang}
            back={back}
          />
        ) : (
          <>
            <button className="textbtn" onClick={back}>
              {t("Back to classroom", "العودة إلى الصف")}
            </button>
            {error === "student" ? (
              <>
                <p role="alert">
                  {t(
                    "Could not open the student report.",
                    "تعذر فتح تقرير الطالب.",
                  )}
                </p>
                <button onClick={() => setVersion((v) => v + 1)}>
                  {t("Retry", "إعادة المحاولة")}
                </button>
              </>
            ) : (
              <p role="status">
                {t("Loading student report…", "جارٍ تحميل تقرير الطالب…")}
              </p>
            )}
          </>
        )}
      </main>
    );
  const rows =
    data?.students.filter((row) => {
      const search = query.trim().toLowerCase();
      return (
        (!search ||
          [
            row.id,
            learnerName(row, (en) => en),
            learnerName(row, (_, ar) => ar),
          ].some((s) => s.toLowerCase().includes(search))) &&
        (unit === "all" || row.unit === unit) &&
        (level === "all" || (row.level ?? "none") === level) &&
        (!review || row.reviews > 0)
      );
    }) ?? [];
  return (
    <main id="main" className="teacher-shell">
      <header className="teacher-intro">
        <div>
          <h1>{t("Teacher dashboard", "لوحة المعلم")}</h1>
          <p>
            {t(
              "Review attempts, trace their evidence and identify what to teach next.",
              "راجع المحاولات وتتبّع أدلتها وحدد ما ينبغي تدريسه تالياً.",
            )}
          </p>
        </div>
        <button onClick={() => setVersion((v) => v + 1)}>
          <RefreshCw size={16} />
          {t("Refresh", "تحديث")}
        </button>
      </header>
      <div
        className="teacher-cohorts"
        role="group"
        aria-label={t("Classroom data source", "مصدر بيانات الصف")}
      >
        <button
          aria-pressed={cohort === "practice"}
          onClick={() => changeCohort("practice")}
        >
          {t("Saved practice", "التدريب المحفوظ")}
        </button>
        <button
          aria-pressed={cohort === "demo"}
          onClick={() => changeCohort("demo")}
        >
          {t("Demo classroom", "الصف التجريبي")}
        </button>
      </div>
      <p className="teacher-source">
        {cohort === "demo"
          ? t(
              "DEMO · Fictional learners with real engine assessments. Guided demo attempts from this browser also appear here.",
              "تجريبي · متعلّمون افتراضيون بتقييمات حقيقية من المحرك. تظهر أيضاً محاولات العرض الموجّه من هذا المتصفح.",
            )
          : t(
              "Showing simulation attempts available to this browser. Each practice series has its own learner label.",
              "تُعرض محاولات المحاكاة المتاحة لهذا المتصفح. لكل سلسلة تدريب معرّف متعلّم مستقل.",
            )}
      </p>
      {!data ? (
        error === "overview" ? (
          <section className="panel">
            <p role="alert">
              {t(
                "Classroom data could not be loaded.",
                "تعذر تحميل بيانات الصف.",
              )}
            </p>
            <button onClick={() => setVersion((v) => v + 1)}>
              {t("Retry", "إعادة المحاولة")}
            </button>
          </section>
        ) : (
          <p role="status">{t("Loading classroom…", "جارٍ تحميل الصف…")}</p>
        )
      ) : (
        <>
          <nav
            className="teacher-section-nav"
            aria-label={t("Teacher areas", "أقسام المعلّم")}
          >
            {[
              ["overview", t("Class overview", "نظرة عامة")],
              ["intelligence", t("Skill intelligence", "تحليل المهارات")],
              ["directory", t("Attempts directory", "دليل المحاولات")],
              ["review", t("Review & teaching", "المراجعة والتدريس")],
            ].map(([id, name]) => (
              <button
                key={id}
                aria-current={section === id ? "location" : undefined}
                onClick={() => jump(id)}
              >
                {name}
              </button>
            ))}
          </nav>
          <div id="teacher-overview" tabIndex={-1}>
            <TeacherOverview data={data} />
          </div>
          {data.metrics.students === 0 && (
            <section className="panel teacher-panel">
              <h3>
                {t("No saved attempts yet", "لا توجد محاولات محفوظة بعد")}
              </h3>
              <p>
                {t(
                  "Start a student attempt or open the demo classroom to explore the dashboard.",
                  "ابدأ محاولة طالب أو افتح الصف التجريبي لاستكشاف لوحة المعلم.",
                )}
              </p>
              <button className="primary" onClick={() => changeCohort("demo")}>
                {t("Open demo classroom", "فتح الصف التجريبي")}
              </button>
            </section>
          )}
          <ClassSummaryPanel data={data} lang={lang} engine={engine} />
          <section
            id="teacher-directory"
            tabIndex={-1}
            className="panel teacher-panel"
          >
            <h3>{t("Students", "الطلاب")}</h3>
            <div className="teacher-filters">
              <label>
                {t("Search students", "البحث عن الطلاب")}
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("Name or learner ID", "الاسم أو معرّف المتعلّم")}
                />
              </label>
              <label>
                {t("Unit", "الوحدة")}
                <select
                  aria-label={t("Unit", "الوحدة")}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  <option value="all">{t("All labs", "جميع المختبرات")}</option>
                  {Object.keys(data.labs).map((id) => (
                    <option key={id} value={id}>
                      {labName(id, t)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t("Practice level", "مستوى التدريب")}
                <select
                  aria-label={t("Practice level", "مستوى التدريب")}
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="all">
                    {t("All levels", "جميع المستويات")}
                  </option>
                  {levels.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                  <option value="none">{t("Unassessed", "غير مقيّم")}</option>
                </select>
              </label>
              <label className="teacher-checkbox">
                <input
                  type="checkbox"
                  checked={review}
                  onChange={(e) => setReview(e.target.checked)}
                />
                {t("Needs review only", "بحاجة إلى مراجعة فقط")}
              </label>
            </div>
            {!rows.length ? (
              <p>
                <Search size={15} />{" "}
                {t(
                  "No students match the current filters.",
                  "لا يوجد طلاب يطابقون عوامل التصفية الحالية.",
                )}
              </p>
            ) : (
              <ul className="teacher-roster">
                {rows.map((row) => (
                  <li key={row.id}>
                    <button onClick={() => openStudent(row.id)}>
                      <span>
                        <b>{learnerName(row, t)}</b>
                        <small>{labName(row.unit, t)}</small>
                      </span>
                      <span>
                        <small>{t("Latest attempt", "آخر محاولة")}</small>
                        {dateOf(row.date, lang)}
                      </span>
                      <span>
                        <small>{t("Attempts", "المحاولات")}</small>
                        {row.attempts}
                      </span>
                      <span>
                        <small>
                          {t("Latest assessed level", "آخر مستوى مقيّم")}
                        </small>
                        {row.level ? (
                          <b className="teacher-level-badge">{row.level}</b>
                        ) : (
                          label(row.status, t)
                        )}
                      </span>
                      {row.reviews > 0 && (
                        <span className="teacher-flag">
                          <Flag size={14} />
                          {row.reviews} {t("Needs review", "بحاجة إلى مراجعة")}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section id="teacher-intelligence" tabIndex={-1}>
            <h2>{t("Skill intelligence", "تحليل المهارات")}</h2>
            <p>
              {t(
                "Each cell shows the latest assessed skill status. Open a learner to inspect the evidence. Directory filters also apply here.",
                "تعرض كل خلية آخر حالة مقيّمة للمهارة. افتح ملف المتعلّم لفحص الأدلة. تُطبّق هنا أيضاً مرشحات الدليل.",
              )}
            </p>
            {(unit === "all" ? Object.keys(data.labs) : [unit]).map((id) => (
              <SkillHeatmap
                key={id}
                students={rows}
                lang={lang}
                unit={id}
                openStudent={openStudent}
              />
            ))}
          </section>
          <section
            className="panel teacher-panel"
            id="teacher-review"
            tabIndex={-1}
          >
            <h2>
              {t(
                "Review & teaching recommendations",
                "المراجعة وتوصيات التدريس",
              )}
            </h2>
            <h3>{t("Flagged assessments", "التقييمات التي تتطلب مراجعة")}</h3>
            {data.students.some((row) => row.reviews > 0) ? (
              <ul>
                {data.students
                  .filter((row) => row.reviews > 0)
                  .map((row) => (
                    <li key={row.id}>
                      <a
                        href="#teacher-review"
                        onClick={(e) => {
                          e.preventDefault();
                          openStudent(row.id);
                        }}
                      >
                        {learnerName(row, t)} · {row.reviews}{" "}
                        {t("items to review", "عناصر للمراجعة")}
                      </a>
                    </li>
                  ))}
              </ul>
            ) : (
              <p>
                {t(
                  "No review flags in the latest assessments.",
                  "لا توجد إشارات مراجعة في أحدث التقييمات.",
                )}
              </p>
            )}
            <h3>{t("Teaching focus by studio", "محور التدريس حسب المختبر")}</h3>
            {Object.keys(data.labs).map((id) => (
              <div key={id}>
                <b>{labName(id, t)}</b>
                <p>
                  {engine[id]?.focus?.[lang] ??
                    data.requirements.find((q) => q.unit === id)?.name[lang] ??
                    t("No teaching focus available.", "لا يتوفر محور تدريس.")}
                </p>
                <small>
                  {engine[id]?.focus
                    ? t(
                        "Assessment engine class summary",
                        "ملخص الصف من محرك التقييم",
                      )
                    : t(
                        "Saved requirement evidence",
                        "أدلة المتطلبات المحفوظة",
                      )}
                </small>
              </div>
            ))}
          </section>
        </>
      )}
    </main>
  );
}
