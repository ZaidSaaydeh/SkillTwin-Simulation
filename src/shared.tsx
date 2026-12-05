import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronRight,
  Clock3,
  AlertTriangle,
  ListTree,
  NotebookPen,
  Lightbulb,
  ChevronDown,
} from "lucide-react";
import {
  useT,
  mapping,
  prompts,
  request,
  type Act,
  type Ev,
  type Session,
} from "./model";
import { label } from "./language";
export function useDraft<T>(key: string, initial: T): [T, (v: T) => void] {
  const [v, set] = useState<T>(() => {
    try {
      const d = sessionStorage.getItem("st-draft:" + key);
      return d === null ? initial : JSON.parse(d);
    } catch {
      return initial;
    }
  });
  return [
    v,
    (next: T) => {
      set(next);
      try {
        sessionStorage.setItem("st-draft:" + key, JSON.stringify(next));
      } catch {
        /* browser storage optional */
      }
    },
  ];
}
export function Evidence({ s, full = false }: { s: Session; full?: boolean }) {
  const t = useT(),
    [all, setAll] = useState<Ev[] | null>(null),
    [err, setErr] = useState("");
  useEffect(() => {
    setAll(null);
    setErr("");
  }, [s.id, s.eventCount]);
  const events = (all || s.events).slice(full || all ? 0 : -5).reverse();
  return (
    <section className="panel timeline">
      <div className="section-head">
        <h3>
          <ListTree size={18} />
          {t("Evidence timeline", "التسلسل الزمني للأدلة")}
        </h3>
        <span className="count">{s.eventCount}</span>
      </div>
      {!events.length ? (
        <p className="empty">
          {t(
            "Your first workbench action will appear here.",
            "سيظهر أول إجراء تنفذه هنا.",
          )}
        </p>
      ) : (
        <ol>
          {events.map((e) => (
            <li key={e.id} className={e.tone}>
              <i>
                {e.tone === "warning" || e.tone === "rejected" ? (
                  <AlertTriangle size={12} />
                ) : (
                  <Check size={12} />
                )}
              </i>
              <div>
                <small>
                  {e.task} · #{e.seq} ·{" "}
                  <time>
                    {new Date(e.t).toLocaleTimeString(s.lang, {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </small>
                <strong>{label(e.code, t)}</strong>
                {Object.keys(e.detail).length > 0 && (
                  <span dir="auto" className="event-detail">
                    {Object.entries(e.detail)
                      .filter(([k]) => !["en", "ar"].includes(k))
                      .map(([, v]) =>
                        Array.isArray(v) ? v.join(" / ") : String(v),
                      )
                      .join(" · ")}
                  </span>
                )}
                {full && (
                  <details>
                    <summary>{t("Inspect event", "فحص الحدث")}</summary>
                    <pre dir="ltr">
                      {JSON.stringify(
                        { input: e.input, evidence: e.log },
                        null,
                        2,
                      )}
                    </pre>
                  </details>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      {!all && s.eventCount > events.length && (
        <button
          className="textbtn"
          onClick={async () => {
            try {
              setAll(await request<Ev[]>("sessions/" + s.id + "/history"));
              setErr("");
            } catch {
              setErr(label("storage_unavailable", t));
            }
          }}
        >
          {t("Show all events", "عرض جميع الأحداث")} <ChevronDown size={15} />
        </button>
      )}
      {err && <p role="alert">{err}</p>}
    </section>
  );
}
export function Notes({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    [note, set] = useDraft(
      s.id + s.mission + "note",
      s.claims[s.mission] || "",
    );
  return (
    <section className="panel notes">
      <h3>
        <NotebookPen size={18} />
        {t("Field notes", "ملاحظات العمل")}
      </h3>
      <label>
        {t(...prompts[s.mission])}
        <textarea
          dir="auto"
          value={note}
          maxLength={2000}
          onChange={(e) => set(e.target.value)}
          rows={3}
        />
      </label>
      <button
        disabled={!note.trim() || s.claims[s.mission] === note}
        onClick={() => act("claim", { text: note })}
      >
        {s.claims[s.mission] === note && note ? (
          <Check size={16} />
        ) : (
          <NotebookPen size={16} />
        )}{" "}
        {s.claims[s.mission] === note && note
          ? t("Note recorded", "تم تسجيل الملاحظة")
          : t("Record explanation", "تسجيل الشرح")}
      </button>
    </section>
  );
}
export function Hints({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    [id, set] = useState(mapping[s.mission][0]);
  const hs = Object.values(s.hints).filter((h) => h.requirement === id);
  const list = mapping[s.mission];
  return (
    <section className="panel hints">
      <h3>
        <Lightbulb size={18} />
        {t("Practice hints", "تلميحات التدريب")}
      </h3>
      <label>
        {t("Requirement", "المتطلب")}
        <select value={id} onChange={(e) => set(e.target.value)}>
          {list.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      {hs.map((h) => (
        <p key={h.level}>
          <strong>{h.level}.</strong> {h[s.lang]}
        </p>
      ))}
      {hs.length < 3 && (
        <button
          onClick={() => act("hint", { requirement: id, level: hs.length + 1 })}
        >
          {t("Open hint", "فتح التلميح")} {hs.length + 1}{" "}
          <ChevronRight size={15} />
        </button>
      )}
    </section>
  );
}
export function Metric({
  name,
  value,
}: {
  name: string;
  value: React.ReactNode;
}) {
  return (
    <div className="metric">
      <small>{name}</small>
      <b>{value}</b>
    </div>
  );
}
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="empty">
      <Clock3 size={16} />
      {children}
    </p>
  );
}
