import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Flag, NotebookPen } from "lucide-react";
import {
  labName,
  request,
  useT,
  type Entry,
  type Lang,
  type Report,
} from "../model";
import { SkillSignature, AttemptHistory } from "../SkillSignature";
import { label } from "../language";
import { dateOf, learnerName } from "./labels";
import type { Attempt, AttemptEvidence, Student } from "./types";

function AttemptComparison({
  attempts,
  current,
  lang,
}: {
  attempts: Attempt[];
  current: Attempt;
  lang: Lang;
}) {
  const t = useT();
  const [base, setBase] = useState(
    attempts.filter((a) => a.report && a.num < current.num).at(-1)?.id ?? "",
  );
  const [target, setTarget] = useState(
    current.report
      ? current.id
      : (attempts.filter((a) => a.report).at(-1)?.id ?? ""),
  );
  const choices = attempts.filter((a) => a.report);
  if (choices.length < 2)
    return (
      <section className="panel teacher-panel">
        <h3>{t("Attempt comparison", "مقارنة المحاولات")}</h3>
        <p>
          {t(
            "Two assessed attempts are needed for comparison.",
            "تتطلب المقارنة محاولتين مقيّمتين.",
          )}
        </p>
      </section>
    );
  const later = choices.find((a) => a.id === target) ?? choices.at(-1)!;
  const earlierOptions = choices.filter((a) => a.num < later.num);
  const earlier =
    earlierOptions.find((a) => a.id === base) ?? earlierOptions.at(-1)!;
  const previous = earlier.report!,
    next = later.report!;
  const changed = next.skills.flatMap((skill) => {
    const old = previous.skills.find((s) => s.id === skill.id);
    return old && (old.verified !== skill.verified || old.label !== skill.label)
      ? [{ skill, old }]
      : [];
  });
  const improved = next.requirements.filter(
    (req) =>
      req.status === "VERIFIED" &&
      previous.requirements.some(
        (prev) => prev.id === req.id && prev.status !== "VERIFIED",
      ),
  );
  const gaps = next.requirements.filter((req) => req.status !== "VERIFIED");
  return (
    <section className="panel teacher-panel">
      <h3>
        <ArrowUpRight size={18} />
        {t("Attempt comparison", "مقارنة المحاولات")}
      </h3>
      <div className="fields">
        <label>
          {t("Earlier attempt", "المحاولة السابقة")}
          <select
            aria-label={t("Earlier attempt", "المحاولة السابقة")}
            value={earlier.id}
            onChange={(e) => setBase(e.target.value)}
          >
            {earlierOptions.map((a) => (
              <option key={a.id} value={a.id}>
                #{a.num} · {a.report!.practice_level}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Later attempt", "المحاولة اللاحقة")}
          <select
            aria-label={t("Later attempt", "المحاولة اللاحقة")}
            value={later.id}
            onChange={(e) => setTarget(e.target.value)}
          >
            {choices.slice(1).map((a) => (
              <option key={a.id} value={a.id}>
                #{a.num} · {a.report!.practice_level}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="teacher-progression">
        <span>{t("Practice level", "مستوى التدريب")}</span>{" "}
        <strong dir="ltr">
          {previous.practice_level} → {next.practice_level}
        </strong>
      </p>
      <div className="teacher-compare">
        <div>
          <h4>{t("Changed skills", "المهارات التي تغيّرت")}</h4>
          {changed.length ? (
            <ul>
              {changed.map(({ skill, old }) => (
                <li key={skill.id}>
                  {skill.name[lang]} ·{" "}
                  <b dir="ltr">
                    {old.verified}/{old.total} → {skill.verified}/{skill.total}
                  </b>
                </li>
              ))}
            </ul>
          ) : (
            <p>—</p>
          )}
        </div>
        <div>
          <h4>
            {t("Newly verified requirements", "متطلبات تم التحقق منها حديثاً")}
          </h4>
          {improved.length ? (
            <ul>
              {improved.map((req) => (
                <li key={req.id}>
                  {req.id} · {req.description[lang]}
                </li>
              ))}
            </ul>
          ) : (
            <p>—</p>
          )}
        </div>
        <div>
          <h4>{t("Remaining gaps", "الفجوات المتبقية")}</h4>
          {gaps.length ? (
            <ul>
              {gaps.map((req) => (
                <li key={req.id}>
                  {req.id} · {req.description[lang]}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {t(
                "All recorded requirements verified.",
                "تم التحقق من جميع المتطلبات المسجلة.",
              )}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function ReportDetails({
  report,
  lang,
  openEvidence,
}: {
  report: Report;
  lang: Lang;
  openEvidence: () => void;
}) {
  const t = useT();
  return (
    <section className="panel teacher-panel">
      <h3>{t("Assessment report", "تقرير التقييم")}</h3>
      <p>
        {t("Practice level", "مستوى التدريب")}{" "}
        <strong className="teacher-level-badge">{report.practice_level}</strong>
      </p>
      <div className="teacher-report-skills">
        {report.skills.map((skill) => (
          <div key={skill.id}>
            <b>{skill.name[lang]}</b>
            <small>
              {skill.label_text[lang]} · {skill.verified}/{skill.total}
            </small>
          </div>
        ))}
      </div>
      <h4>{t("Criteria results", "نتائج المعايير")}</h4>
      <ul className="teacher-criteria">
        {Object.entries(report.criteria).map(([id, value]) => (
          <li key={id}>
            <b>{id}</b>
            <span className={"status " + value.status}>
              {label(value.status, t)}
            </span>
          </li>
        ))}
      </ul>
      <h4>{t("Requirement results", "نتائج المتطلبات")}</h4>
      <ul className="teacher-requirements">
        {report.requirements.map((req) => (
          <li key={req.id}>
            <details>
              <summary>
                <b>{req.id}</b> {req.description[lang]}{" "}
                <span className={"status " + req.status}>
                  {label(req.status, t)}
                </span>
                {req.needs_teacher_review && (
                  <span className="teacher-flag">
                    <Flag size={13} />{" "}
                    {t("Needs teacher review", "بحاجة إلى مراجعة المعلم")}
                  </span>
                )}
              </summary>
              {req.evidence.length ? (
                <ul>
                  {req.evidence.map((item, index) => (
                    <li key={item.log_id + "-" + index}>
                      <b>{item.log_id}</b> <span dir="auto">{item.text}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  {t(
                    "No evidence lines were cited.",
                    "لم ترد إحالات إلى أدلة.",
                  )}
                </p>
              )}
              <button className="textbtn" onClick={openEvidence}>
                {t(
                  "Inspect the evidence timeline",
                  "افحص التسلسل الزمني للأدلة",
                )}
              </button>
            </details>
          </li>
        ))}
      </ul>
      <h4>{t("Recommended exercises", "التمارين المقترحة")}</h4>
      {report.recommended_exercises.length ? (
        <ul>
          {report.recommended_exercises.map((item) => (
            <li key={item.id}>{item[lang]}</li>
          ))}
        </ul>
      ) : (
        <p>
          {t(
            "No exercises were suggested by the engine.",
            "لم يقترح المحرك تمارين.",
          )}
        </p>
      )}
    </section>
  );
}

function EvidenceLine({ entry }: { entry: Entry }) {
  const t = useT();
  const kinds: Record<string, string> = {
    claim: t("Claim", "شرح"),
    hint: t("Hint", "تلميح"),
    record: t("Record", "سجل"),
    action: t("Action", "إجراء"),
  };
  return (
    <li id={"evidence-" + entry.id}>
      <b>
        {entry.id} · {entry.task} · {kinds[entry.type]}
      </b>{" "}
      {entry.text ? (
        <span dir="auto">{entry.text}</span>
      ) : (
        <span dir="ltr">
          {entry.name}
          {entry.value !== undefined ? " · " + JSON.stringify(entry.value) : ""}
        </span>
      )}
    </li>
  );
}

export function EvidenceExplorer({
  data,
  lang,
}: {
  data: AttemptEvidence;
  lang: Lang;
}) {
  const t = useT();
  const [filter, setFilter] = useState("all");
  const kinds = [
    ["all", t("Full timeline", "التسلسل الكامل")],
    ["record", t("Records", "السجلات")],
    ["claim", t("Claims", "الشروحات")],
    ["hint", t("Hints", "التلميحات")],
    ["warning", t("Issues and corrections", "المشكلات والتصحيحات")],
  ];
  const ids = new Set(data.log.map((entry) => entry.id));
  const events = data.events.filter((event) => {
    if (filter === "all") return true;
    if (filter === "warning")
      return (
        event.tone === "warning" ||
        event.tone === "rejected" ||
        [
          "remove_cable",
          "enable_firewall",
          "set_admin_password",
          "set_folder_permissions",
          "configure_ip",
          "submit_cash_flow",
          "submit_break_even",
          "submit_revised_forecast",
        ].includes(event.action) ||
        event.log.some(
          (line) => line.type === "record" && line.name === "ping_results",
        )
      );
    return event.log.some((entry) => entry.type === filter);
  });
  return (
    <section
      id="teacher-evidence"
      tabIndex={-1}
      className="panel teacher-panel teacher-evidence"
    >
      <h3>{t("Evidence explorer", "مستكشف الأدلة")}</h3>
      <p>
        {data.submitted
          ? t(
              "Submitted evidence is marked in the timeline. Later activity remains visible with its original sequence.",
              "الأدلة المرسلة معلّمة في التسلسل. تبقى الأنشطة اللاحقة مرئية بترتيبها الأصلي.",
            )
          : t(
              "This attempt has no submitted assessment evidence yet. The timeline shows saved activity.",
              "لم ترسل هذه المحاولة أدلة تقييم بعد. يعرض التسلسل الأنشطة المحفوظة.",
            )}
      </p>
      <label>
        {t("Evidence type", "نوع الدليل")}
        <select
          aria-label={t("Evidence type", "نوع الدليل")}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          {kinds.map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
      </label>
      {!events.length ? (
        <p>
          {t(
            "No events match this selection.",
            "لا توجد أحداث مطابقة لهذا التحديد.",
          )}
        </p>
      ) : (
        <ol className="teacher-events">
          {events.map((event) => (
            <li key={event.id} className={event.tone}>
              <details open={filter !== "all" || undefined}>
                <summary>
                  <span>
                    {event.seq} · {event.task} · {label(event.code, t)}
                  </span>{" "}
                  <small>{dateOf(event.t, lang)}</small>
                </summary>
                <small dir="ltr">{event.action}</small>{" "}
                {event.log.some((line) => ids.has(line.id)) && (
                  <span className="teacher-tag">
                    {t("Submitted evidence", "دليل مرسل")}
                  </span>
                )}
                <ul>
                  {event.log
                    .filter(
                      (e) =>
                        filter === "all" ||
                        filter === "warning" ||
                        e.type === filter,
                    )
                    .map((entry) => (
                      <EvidenceLine key={entry.id} entry={entry} />
                    ))}
                </ul>
                {(Object.keys(event.input).length > 0 ||
                  Object.keys(event.detail).length > 0) && (
                  <details>
                    <summary>{t("Action details", "تفاصيل الإجراء")}</summary>
                    <pre dir="ltr">
                      {JSON.stringify(
                        { input: event.input, outcome: event.detail },
                        null,
                        2,
                      )}
                    </pre>
                  </details>
                )}
              </details>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function TeacherNotes({ data }: { data: AttemptEvidence }) {
  const t = useT();
  const [note, setNote] = useState(data.note),
    [saved, setSaved] = useState(data.note),
    [status, setStatus] = useState("");
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("saving");
    try {
      const result = await request<{ note: string }>(
        "teacher/attempts/" + data.id + "/note",
        { note },
      );
      setSaved(result.note);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }
  return (
    <section className="panel teacher-panel">
      <h3>
        <NotebookPen size={18} />
        {t("Teacher notes", "ملاحظات المعلم")}
      </h3>
      <p>
        {t(
          "Notes are saved per attempt for this browser.",
          "تُحفظ الملاحظات لكل محاولة في هذا المتصفح.",
        )}
      </p>
      <form onSubmit={save}>
        <label>
          {t("Note for this attempt", "ملاحظة لهذه المحاولة")}
          <textarea
            value={note}
            maxLength={2000}
            dir="auto"
            rows={4}
            onChange={(e) => {
              setNote(e.target.value);
              if (status !== "saving") setStatus("");
            }}
          />
        </label>
        <button
          disabled={status === "saving" || note === saved}
          className="primary"
        >
          {t("Save note", "حفظ الملاحظة")}
        </button>
        <span role={status === "error" ? "alert" : "status"}>
          {status === "saved"
            ? t("Note saved", "تم حفظ الملاحظة")
            : status === "error"
              ? t(
                  "Note could not be saved. Try again.",
                  "تعذر حفظ الملاحظة. حاول مجدداً.",
                )
              : status === "saving"
                ? t("Saving…", "جارٍ الحفظ…")
                : ""}
        </span>
      </form>
    </section>
  );
}

export function StudentDetailPanel({
  student,
  lang,
  back,
}: {
  student: Student;
  lang: Lang;
  back: () => void;
}) {
  const t = useT(),
    latest =
      student.attempts.filter((a) => a.report).at(-1) ??
      student.attempts.at(-1)!;
  const [id, setId] = useState(latest.id),
    [data, setData] = useState<AttemptEvidence | null>(null),
    [error, setError] = useState(false),
    [retry, setRetry] = useState(0);
  const attempt = student.attempts.find((a) => a.id === id) ?? latest;
  useEffect(() => {
    let active = true;
    setData(null);
    setError(false);
    void request<AttemptEvidence>("teacher/attempts/" + id).then(
      (value) => {
        if (active) setData(value);
      },
      () => {
        if (active) setError(true);
      },
    );
    return () => {
      active = false;
    };
  }, [id, retry]);
  function openEvidence() {
    const element = document.getElementById("teacher-evidence");
    element?.focus();
    element?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <button className="textbtn" onClick={back}>
        <ArrowLeft size={17} />
        {t("Back to classroom", "العودة إلى الصف")}
      </button>
      <header className="teacher-intro">
        <h1>{learnerName(student, t)}</h1>
        <p>
          {labName(student.unit, t)} · {student.attempts.length}{" "}
          {t("attempts", "محاولات")}
          {latest.report && (
            <>
              {" "}
              · {t("Latest assessed level", "آخر مستوى مقيّم")}{" "}
              <b>{latest.report.practice_level}</b>
            </>
          )}
        </p>
      </header>
      <section className="panel teacher-panel">
        <h3>{t("Attempt history", "سجل المحاولات")}</h3>
        <div className="teacher-history">
          {[...student.attempts].reverse().map((a) => (
            <button
              key={a.id}
              aria-pressed={a.id === id}
              onClick={() => setId(a.id)}
            >
              <b>
                #{a.num} · {a.report?.practice_level ?? label(a.status, t)}
              </b>
              <small>{dateOf(a.date, lang)}</small>
              {a.report?.requirements.some(
                (req) => req.needs_teacher_review,
              ) && (
                <span className="teacher-flag">
                  <Flag size={13} />
                  {t("Needs teacher review", "بحاجة إلى مراجعة المعلم")}
                </span>
              )}
            </button>
          ))}
        </div>
      </section>
      <AttemptHistory items={student.attempts} />
      <SkillSignature report={attempt.report} lang={lang} />
      <AttemptComparison
        key={student.id}
        attempts={student.attempts}
        current={attempt}
        lang={lang}
      />
      {attempt.report ? (
        <ReportDetails
          report={attempt.report}
          lang={lang}
          openEvidence={openEvidence}
        />
      ) : (
        <section className="panel teacher-panel">
          <h3>{t("Assessment report", "تقرير التقييم")}</h3>
          <p>
            {t(
              "No engine report is available for this attempt.",
              "لا يوجد تقرير تقييم لهذه المحاولة.",
            )}
          </p>
        </section>
      )}
      {error ? (
        <section className="panel">
          <p role="alert">
            {t(
              "Attempt evidence could not be loaded.",
              "تعذر تحميل أدلة المحاولة.",
            )}
          </p>
          <button onClick={() => setRetry((v) => v + 1)}>
            {t("Retry", "إعادة المحاولة")}
          </button>
        </section>
      ) : data?.id === id ? (
        <>
          <section className="panel teacher-panel">
            <h3>{t("Student explanations", "شروحات الطالب")}</h3>
            {data.events.some((event) =>
              event.log.some((line) => line.type === "claim"),
            ) ? (
              <ul className="teacher-claims">
                {data.events
                  .flatMap((event) =>
                    event.log.filter((line) => line.type === "claim"),
                  )
                  .map((line) => (
                    <li key={line.id}>
                      <b>
                        {line.task} · {line.id}
                      </b>
                      <p dir="auto">{line.text}</p>
                    </li>
                  ))}
              </ul>
            ) : (
              <p>{t("No explanations were recorded.", "لم تُسجّل شروحات.")}</p>
            )}
          </section>
          <EvidenceExplorer key={data.id} data={data} lang={lang} />
          <TeacherNotes key={data.id} data={data} />
        </>
      ) : (
        <p role="status">
          {t("Loading attempt evidence…", "جارٍ تحميل أدلة المحاولة…")}
        </p>
      )}
    </>
  );
}
