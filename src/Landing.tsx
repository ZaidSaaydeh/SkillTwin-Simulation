import { ArrowRight, CircuitBoard, ScanLine, Route, Play } from "lucide-react";
import { useT } from "./model";
export function LandingHero({
  studios,
  demo,
}: {
  studios: () => void;
  demo: () => void;
}) {
  const t = useT();
  return (
    <section className="landing-hero">
      <div className="hero-copy">
        <p className="eyebrow">
          <span className="identity-rule" />
          {t("Skill Intelligence Studio", "استوديو المهارات المهنية")}
        </p>
        <h1>
          {t("Real work.", "مهام واقعية.")}
          <br />
          <em>{t("Real practice.", "تدريب عملي.")}</em>
        </h1>
        <p className="hero-intro">
          {t(
            "Build an office network or plan a café’s finances. See what your decisions change, then practise the skills that need work.",
            "جهّز شبكة مكتب أو خطّط لمالية مقهى. اكتشف أثر قراراتك وتدرّب على المهارات التي تحتاج إلى تطوير.",
          )}
        </p>
        <div className="hero-actions">
          <button className="primary" onClick={studios}>
            {t("Explore studios", "استكشف المختبرات")}
            <ArrowRight size={18} />
          </button>
          <button onClick={demo}>
            <Play size={16} />
            {t("View guided demo", "شاهد العرض الموجّه")}
          </button>
        </div>
      </div>
      <figure className="hero-photo">
        <img
          src="/media/studio-hero.webp"
          fetchPriority="high"
          alt={t(
            "Trainee connecting a network switch at a workbench in Amman",
            "متدرّبة توصل مبدّل شبكة في مساحة عمل في عمّان",
          )}
        />
        <svg aria-hidden="true" viewBox="0 0 120 120">
          <path d="m6 45 36-21 36 21v42l-36 21L6 87Zm37-22 36-21 36 21v42l-36 21-36-21Z" />
        </svg>
      </figure>
    </section>
  );
}
export function LearningCycle({
  studios,
  teacher,
}: {
  studios: () => void;
  teacher: () => void;
}) {
  const t = useT();
  return (
    <>
      <section className="cycle">
        <h2>{t("How practice works", "كيف تتدرّب؟")}</h2>
        <div>
          {(
            [
              [
                CircuitBoard,
                t("Practice", "مارِس"),
                t(
                  "Use workplace tools to solve a brief.",
                  "استخدم الأدوات المهنية لتنفيذ مهمة.",
                ),
              ],
              [
                ScanLine,
                t("Identify", "حدّد"),
                t(
                  "Trace each assessed skill to your evidence.",
                  "تتبّع الأدلة وراء كل مهارة تم تقييمها.",
                ),
              ],
              [
                Route,
                t("Improve", "تطوّر"),
                t(
                  "Try again and compare your attempts.",
                  "حاول مجدداً وقارن بين المحاولات.",
                ),
              ],
            ] as const
          ).map(([Icon, title, copy]) => {
            return (
              <article key={title}>
                <Icon size={23} />
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            );
          })}
        </div>
      </section>
      <section className="landing-end">
        <div>
          <h2>{t("Choose your perspective", "اختر طريقة الاستكشاف")}</h2>
          <p>
            {t(
              "Students practise in the studios. Teachers can inspect the evidence behind each result.",
              "يتدرّب الطلاب في المختبرات، ويمكن للمعلّمين فحص الأدلة وراء كل نتيجة.",
            )}
          </p>
        </div>
        <div className="hero-actions">
          <button className="primary" onClick={studios}>
            {t("Go to studios", "انتقل إلى المختبرات")}
          </button>
          <button onClick={teacher}>
            {t("Open teacher dashboard", "افتح لوحة المعلّم")}
          </button>
        </div>
      </section>
    </>
  );
}
