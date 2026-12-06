import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  FlaskConical,
  Globe2,
  Moon,
  Sun,
  LoaderCircle,
  Play,
} from "lucide-react";
import {
  Locale,
  request,
  tasks,
  titles,
  instructions,
  labName,
  siteName,
  type Lang,
  type Session,
  type Summary,
  type Act,
} from "./model";
import { label } from "./language";
import { NetworkTools } from "./NetworkTools";
import { FinanceTools } from "./FinanceTools";
import { Evidence, Hints, Notes } from "./shared";
import { ReportView, Review } from "./Reports";
import { DemoRoleToggle, TeacherDashboardShell } from "./teacher/Dashboard";
import { Orientation } from "./Orientation";
import { LandingHero, LearningCycle } from "./Landing";
function preference(key: string, fallback: string) {
  try {
    return localStorage.getItem("studio:" + key) || fallback;
  } catch {
    return fallback;
  }
}
function Studio() {
  const [landing, setLanding] = useState(
    !location.hash || location.hash === "#home",
  );
  const [theme, setTheme] = useState(() =>
    preference("theme", "light") === "dark" ? "dark" : "light",
  );
  const [view, setView] = useState<"student" | "teacher">("student");
  const [lang, setLang] = useState<Lang>(() =>
      preference("language", "en") === "ar" ? "ar" : "en",
    ),
    [s, setS] = useState<Session | null>(null),
    [list, setList] = useState<Summary[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [loading, setLoading] = useState(true);
  const live = useRef<Session | null>(null),
    lock = useRef(false),
    pending = useRef<{ path: string; body: unknown } | null>(null);
  const queue = useRef<Promise<boolean>>(Promise.resolve(true));
  const tr = (en: string, ar: string) => (lang === "ar" ? ar : en);
  function put(value: Session) {
    live.current = value;
    setS(value);
    setLang(value.lang);
    location.hash = value.id;
  }
  async function refreshList() {
    setList(await request<Summary[]>("sessions"));
  }
  async function load(id: string) {
    setLoading(true);
    try {
      put(await request<Session>("sessions/" + id));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void refreshList()
      .then(() =>
        /^#[\da-f-]{36}$/i.test(location.hash)
          ? load(location.hash.slice(1))
          : setLoading(false),
      )
      .catch(() => {
        setError("storage_unavailable");
        setLoading(false);
      });
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("studio:language", lang);
      localStorage.setItem("studio:theme", theme);
    } catch {}
  }, [lang, theme]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4500);
    return () => clearTimeout(timer);
  }, [notice, s?.rev]);
  useEffect(() => {
    if (
      !s ||
      !(
        ["SUBMITTED", "ASSESSING"].includes(s.status) ||
        (s.report &&
          (!s.feedback || s.feedbackLang !== s.lang) &&
          !s.feedbackError)
      )
    )
      return;
    const id = s.id;
    const timer = setInterval(async () => {
      if (lock.current) return;
      try {
        const next = await request<Session>("sessions/" + id);
        if (
          live.current?.id === id &&
          !lock.current &&
          next.rev >= live.current.rev
        )
          put(next);
      } catch {
        setError("storage_unavailable");
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [
    s?.id,
    s?.status,
    s?.feedback,
    s?.feedbackError,
    s?.feedbackLang,
    s?.lang,
  ]);
  async function execute(path: string, body: unknown, quiet = false) {
    if (lock.current) return false;
    lock.current = true;
    if (!quiet) setBusy(true);
    setError("");
    pending.current = { path, body };
    try {
      const next = await request<Session>(path, body);
      put(next);
      pending.current = null;
      if (!quiet) setNotice(next.events.at(-1)?.code || "");
      return true;
    } catch (e) {
      const code = (e as Error).message;
      setError(code);
      if (
        ![
          "connection_lost",
          "Failed to fetch",
          "storage_unavailable",
          "The operation was aborted due to timeout",
        ].includes(code)
      )
        pending.current = null;
      if (live.current)
        try {
          put(await request<Session>("sessions/" + live.current.id));
        } catch {}
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const act: Act = async (action, payload = {}, task) => {
    const attemptId = live.current?.id;
    queue.current = queue.current.then(() => {
      if (pending.current) {
        setError("connection_lost");
        return false;
      }
      const current = live.current;
      if (!current || current.id !== attemptId) return false;
      return execute(
        "sessions/" + current.id + "/actions",
        {
          requestId: crypto.randomUUID(),
          revision: current.rev,
          task: task || current.mission,
          action,
          payload,
        },
        action === "save_cell",
      );
    });
    return queue.current;
  };
  async function start(unit: string, demo = false) {
    await execute("sessions", {
      requestId: crypto.randomUUID(),
      unit,
      lang,
      demo,
    });
  }
  function home(isLanding = false) {
    setLanding(isLanding);
    window.scrollTo(0, 0);
    live.current = null;
    setS(null);
    history.replaceState(null, "", isLanding ? location.pathname : "#studios");
    setNotice("");
    void refreshList().catch(() => setError("storage_unavailable"));
  }
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view, landing, s?.id, s?.mission, s?.status]);
  const editable = s && ["CREATED", "ACTIVE", "REVIEW"].includes(s.status);
  return (
    <Locale.Provider value={lang}>
      <div className="app" dir={lang === "ar" ? "rtl" : "ltr"}>
        <a
          className="skip"
          href="#main"
          onClick={(e) => {
            e.preventDefault();
            const target = document.getElementById("main");
            target?.setAttribute("tabindex", "-1");
            target?.focus();
            target?.scrollIntoView();
          }}
        >
          {tr("Skip to workspace", "تجاوز إلى مساحة العمل")}
        </a>
        <header className="topbar">
          <button
            className="brand"
            onClick={() => {
              setView("student");
              home(true);
            }}
            disabled={busy}
          >
            <span className="brandmark">
              <img src="/brand/app-icon.svg" alt="" width="38" height="38" />
            </span>
            <span>
              SkillTwin <b>AI</b>
              <small>Practice. Identify. Improve.</small>
            </span>
          </button>
          <nav>
            <button
              className="textbtn"
              aria-current={
                !s && !landing && view === "student" ? "page" : undefined
              }
              onClick={() => {
                setView("student");
                home();
              }}
            >
              <FlaskConical size={17} />
              {tr("Practice studios", "مختبرات التدريب")}
            </button>
            <button
              className="theme-button"
              title={tr("Change theme", "تغيير المظهر")}
              aria-label={tr("Dark mode", "الوضع الداكن")}
              aria-pressed={theme === "dark"}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <DemoRoleToggle view={view} setView={setView} />
            <button
              className="lang"
              disabled={busy}
              onClick={() =>
                s
                  ? act("language", { lang: lang === "en" ? "ar" : "en" })
                  : setLang(lang === "en" ? "ar" : "en")
              }
            >
              <Globe2 size={17} />
              {lang === "en" ? "العربية" : "English"}
            </button>
          </nav>
        </header>
        <main
          id={view === "student" ? "main" : undefined}
          hidden={view === "teacher"}
          className={s ? "workspace" : "catalog"}
        >
          {loading ? (
            <div className="loading">
              <LoaderCircle className="spin" />
              {tr("Loading your workspace…", "جارٍ تحميل مساحة العمل…")}
            </div>
          ) : !s ? (
            <>
              {landing && (
                <LandingHero
                  studios={() => home()}
                  demo={() => start("it_u4", true)}
                />
              )}
              <div className="catalog-heading">
                <div>
                  <p className="eyebrow">
                    {tr("Vocational learning", "التعلّم المهني")}
                  </p>
                  {landing ? (
                    <h2>{tr("Practice studios", "مختبرات التدريب")}</h2>
                  ) : (
                    <h1>{tr("Practice studios", "مختبرات التدريب")}</h1>
                  )}
                </div>
              </div>
              <div className="studio-cards">
                {["it_u4", "bus_u3"].map((u, i) => (
                  <article className="studio-card" key={u}>
                    <img
                      src={
                        "/media/" +
                        (i ? "finance-lab" : "network-lab") +
                        ".webp"
                      }
                      alt={tr(
                        i
                          ? "Café manager working with a ledger and calculator"
                          : "Network switch and patch leads on an office workbench",
                        i
                          ? "مديرة مقهى تراجع السجل المالي بآلة حاسبة"
                          : "مبدّل شبكة وكابلات توصيل في مكتب",
                      )}
                    />
                    <div>
                      <span className="eyebrow">
                        {i
                          ? "BTEC L3 · UNIT 3 · AIM B"
                          : "BTEC L2 · UNIT 4 · AIM C"}
                      </span>
                      <h2>{labName(u, tr)}</h2>
                      <p>{siteName(u, tr)}</p>
                      <div className="card-bottom">
                        <span>
                          {tasks[u].length} {tr("missions", "مهام")}
                        </span>
                        <button
                          className="primary"
                          disabled={busy}
                          onClick={() => start(u)}
                        >
                          {tr("Enter studio", "دخول المختبر")}
                          <ArrowRight size={17} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <section className="demo-entry">
                <div>
                  <Play size={22} />
                  <div>
                    <h3>{tr("Watch the learning loop", "شاهد دورة التعلم")}</h3>
                    <p>
                      {tr(
                        "A guided DEMO follows a fictional technician through mistakes, feedback and corrective practice.",
                        "عرض DEMO موجّه يتابع فنياً افتراضياً أثناء الأخطاء والملاحظات والتدريب التصحيحي.",
                      )}
                    </p>
                  </div>
                </div>
                <button disabled={busy} onClick={() => start("it_u4", true)}>
                  {tr("Start guided demo", "بدء العرض الموجّه")}
                  <ChevronRight size={17} />
                </button>
              </section>
              {landing && (
                <LearningCycle
                  studios={() => home()}
                  teacher={() => {
                    setView("teacher");
                    window.scrollTo(0, 0);
                  }}
                />
              )}
              {list.length > 0 && (
                <section className="panel">
                  <h3>{tr("Your saved attempts", "محاولاتك المحفوظة")}</h3>
                  <div className="attempts">
                    {list.map((x) => (
                      <button onClick={() => load(x.id)} key={x.id}>
                        <span>
                          {x.demo ? "DEMO · " : ""}
                          {labName(x.unit, tr)} · {x.num}
                        </span>
                        <small>{label(x.status, tr)}</small>
                        <ArrowRight size={16} />
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <>
              <aside className="mission-nav">
                <button className="textbtn" onClick={() => home()}>
                  <ArrowLeft size={16} />
                  {tr("All studios", "جميع المختبرات")}
                </button>
                <h2>{labName(s.unit, tr)}</h2>
                <p>{siteName(s.unit, tr)}</p>
                <span className="eyebrow">
                  {s.demo ? "DEMO · " : ""}
                  {tr("Attempt", "المحاولة")} {s.num}
                </span>
                <nav tabIndex={0} aria-label={tr("Missions", "المهام")}>
                  {tasks[s.unit].map((id, i) => (
                    <button
                      disabled={busy || !editable || s.demo}
                      key={id}
                      aria-current={s.mission === id ? "step" : undefined}
                      className={s.mission === id ? "current" : ""}
                      onClick={() => act("enter", {}, id)}
                    >
                      <span className="mission-number">
                        {s.progress[id] === "COMPLETED" ? (
                          <Check size={16} />
                        ) : (
                          i + 1
                        )}
                      </span>
                      <span>
                        <b>{tr(...titles[id])}</b>
                        <small>{label(s.progress[id], tr)}</small>
                      </span>
                    </button>
                  ))}
                </nav>
                <progress
                  max={tasks[s.unit].length}
                  value={
                    Object.values(s.progress).filter((x) => x === "COMPLETED")
                      .length
                  }
                />
                <small>
                  {tr("Mission completion", "إكمال المهام")} ·{" "}
                  {
                    Object.values(s.progress).filter((x) => x === "COMPLETED")
                      .length
                  }
                  /{tasks[s.unit].length}
                </small>
                <button
                  disabled={!editable || busy}
                  onClick={() => act("review")}
                >
                  <BookOpen size={16} />
                  {tr("Review attempt", "مراجعة المحاولة")}
                </button>
              </aside>
              <div className="work-content">
                <div className="workspace-head">
                  <span>
                    {s.mission} / {labName(s.unit, tr)}
                  </span>
                  <small>
                    <span className="saved-dot" />{" "}
                    {tr("Saved evidence", "الأدلة المحفوظة")} · {s.logCount}
                  </small>
                </div>
                {s.status === "CREATED" ? (
                  <section className="brief panel">
                    <img
                      className="brief-photo"
                      src={
                        s.unit === "it_u4"
                          ? "/media/network-lab.webp"
                          : "/media/finance-lab.webp"
                      }
                      alt=""
                    />
                    <p className="eyebrow">
                      {tr("YOUR BRIEFING", "إحاطة المهمة")}
                    </p>
                    <h1>{siteName(s.unit, tr)}</h1>
                    <p>
                      {s.unit === "it_u4"
                        ? tr(
                            "You are the office IT technician. Install a small network for a server, two employee PCs and a shared printer, with a router and switch.",
                            "أنت فني الحاسوب في المكتب. أنشئ شبكة تضم خادماً وجهازي موظفين وطابعة مشتركة مع راوتر وسويتش.",
                          )
                        : tr(
                            "You are a finance assistant at a café in Amman. Help the owner plan cash needs, understand break-even and respond to a late payment.",
                            "أنت مساعد مالي في مقهى بعمان. ساعد المالك في التخطيط للسيولة وفهم نقطة التعادل والتعامل مع تأخر الدفع.",
                          )}
                    </p>
                    <Orientation unit={s.unit} />
                    <button
                      className="primary"
                      disabled={busy}
                      onClick={() => act(s.demo ? "demo_step" : "enter")}
                    >
                      {tr(
                        s.demo ? "Begin guided installation" : "Begin practice",
                        s.demo ? "بدء التركيب الموجّه" : "بدء التدريب",
                      )}
                      <ArrowRight size={18} />
                    </button>
                  </section>
                ) : s.status === "REVIEW" ? (
                  <fieldset disabled={busy}>
                    <Review s={s} act={act} />
                  </fieldset>
                ) : !editable ? (
                  <fieldset disabled={busy}>
                    <ReportView s={s} act={act} />
                  </fieldset>
                ) : (
                  <>
                    <div className="mission-title">
                      <h1>{tr(...titles[s.mission])}</h1>
                      <p>{tr(...instructions[s.mission])}</p>
                    </div>
                    {s.demo && (
                      <section className="demo-banner">
                        <b>
                          DEMO ·{" "}
                          {tr(
                            s.num > 1
                              ? "Corrective practice"
                              : "First installation",
                            s.num > 1 ? "التدريب التصحيحي" : "التركيب الأول",
                          )}
                        </b>
                        <p>
                          {tr(
                            "Actions and notes belong to a scripted fictional technician. Reports come from the connected assessment engine.",
                            "الإجراءات والملاحظات لفني افتراضي ضمن سيناريو العرض. يصدر التقرير من محرك التقييم المتصل.",
                          )}
                        </p>
                        <button
                          disabled={busy}
                          className="primary"
                          onClick={() =>
                            act((s.demoStep || 0) < 5 ? "demo_step" : "review")
                          }
                        >
                          {(s.demoStep || 0) < 5
                            ? tr("Continue demonstration", "متابعة العرض")
                            : tr("Review demonstration", "مراجعة العرض")}
                          <Play size={15} />
                        </button>
                      </section>
                    )}
                    <div className="work-grid" data-unit={s.unit}>
                      <div>
                        <fieldset disabled={busy || s.demo}>
                          {s.unit === "it_u4" ? (
                            <NetworkTools
                              s={s}
                              act={act}
                              busy={busy || s.demo}
                            />
                          ) : (
                            <FinanceTools key={s.mission} s={s} act={act} />
                          )}
                        </fieldset>
                        {!s.demo && (
                          <fieldset disabled={busy}>
                            <Notes key={s.id + s.mission} s={s} act={act} />
                            <div className="mission-actions">
                              <button onClick={() => act("complete")}>
                                <Check size={16} />
                                {tr(
                                  "Mark mission complete",
                                  "تحديد المهمة كمكتملة",
                                )}
                              </button>
                              <button
                                className="primary"
                                onClick={() => {
                                  const i = tasks[s.unit].indexOf(s.mission);
                                  void act(
                                    i === tasks[s.unit].length - 1
                                      ? "review"
                                      : "enter",
                                    {},
                                    tasks[s.unit][
                                      Math.min(i + 1, tasks[s.unit].length - 1)
                                    ],
                                  );
                                }}
                              >
                                {tr("Continue", "متابعة")}
                                <ArrowRight size={16} />
                              </button>
                            </div>
                          </fieldset>
                        )}
                      </div>
                      <aside>
                        <details className="inspector" open>
                          <summary>
                            {tr("Workbench inspector", "مفتّش مساحة العمل")}
                          </summary>
                          <Evidence s={s} />
                          {!s.demo && (
                            <fieldset disabled={busy}>
                              <Hints key={s.mission} s={s} act={act} />
                            </fieldset>
                          )}
                        </details>
                      </aside>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </main>
        {view === "teacher" && <TeacherDashboardShell lang={lang} />}
        {view === "student" && error && (
          <div role="alert" className="toast error">
            {label(error, tr)}
            <button
              onClick={() =>
                pending.current
                  ? execute(pending.current.path, pending.current.body)
                  : s
                    ? load(s.id)
                    : refreshList()
                        .then(() => setError(""))
                        .catch(() => {})
              }
            >
              {tr("Retry", "إعادة المحاولة")}
            </button>
          </div>
        )}
        {view === "student" && !error && (busy || notice) && (
          <div className="toast" role="status">
            {busy ? (
              <>
                <LoaderCircle className="spin" size={16} />
                {tr("Saving…", "جارٍ الحفظ…")}
              </>
            ) : (
              <>
                <Check size={16} />
                {label(notice, tr)}
              </>
            )}
          </div>
        )}
        <footer className="site-footer">
          SkillTwin AI ·{" "}
          {tr("Formative vocational practice", "تدريب مهني تكويني")}
          <span>
            {tr(
              "Training levels are for practice only.",
              "المستويات مخصصة للتدريب فقط.",
            )}
          </span>
        </footer>
      </div>
    </Locale.Provider>
  );
}
export default Studio;
