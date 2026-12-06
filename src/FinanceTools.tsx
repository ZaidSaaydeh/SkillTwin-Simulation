import React, { useState } from "react";
import {
  Calculator,
  ChartNoAxesCombined,
  Receipt,
  MessageSquare,
} from "lucide-react";
import { useT, type Session, type Act } from "./model";
import { Metric, useDraft } from "./shared";
const rowNames: Record<string, [string, string]> = {
  opening: ["Opening balance", "الرصيد الافتتاحي"],
  inflows: ["Cash inflows", "التدفقات الداخلة"],
  fixed: ["Fixed costs", "التكاليف الثابتة"],
  variable: ["Variable costs", "التكاليف المتغيرة"],
  outflows: ["Total outflows", "إجمالي التدفقات الخارجة"],
  net: ["Net cash flow", "صافي التدفق النقدي"],
  closing: ["Closing balance", "الرصيد الختامي"],
};
export function BalanceChart({
  values,
  title,
  scale,
}: {
  values: (number | null)[];
  title: string;
  scale?: number;
}) {
  const t = useT();
  const max =
    scale ??
    Math.max(1, ...values.filter((v): v is number => v !== null).map(Math.abs));
  return (
    <figure className="balance-chart">
      <figcaption>{title}</figcaption>
      <small>
        {t(
          "Zero at centre · balances in JOD",
          "الصفر في المنتصف · الأرصدة بالدينار",
        )}
      </small>
      {values.map((v, i) => (
        <div key={i}>
          <span>
            {t("Month", "شهر")} {i + 1}
          </span>
          <div className="bar-track">
            <i
              className={v !== null && v < 0 ? "negative" : ""}
              style={{
                width: (Math.abs(v ?? 0) / max) * 50 + "%",
              }}
            />
          </div>
          <b dir="ltr">
            {v === null
              ? "—"
              : v.toLocaleString(undefined, { maximumFractionDigits: 2 })}{" "}
            JOD
          </b>
        </div>
      ))}
    </figure>
  );
}
function Months({
  value,
  onChange,
  title,
}: {
  value: number[];
  onChange: (v: number[]) => void;
  title: string;
}) {
  const t = useT();
  return (
    <fieldset className="months">
      <legend>{title}</legend>
      {[1, 2, 3].map((m) => (
        <label key={m}>
          <input
            type="checkbox"
            checked={value.includes(m)}
            onChange={(e) =>
              onChange(
                e.target.checked ? [...value, m] : value.filter((x) => x !== m),
              )
            }
          />
          {t("Month", "شهر")} {m}
        </label>
      ))}
    </fieldset>
  );
}
function Calculate({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    [a, setA] = useState(""),
    [b, setB] = useState(""),
    [op, setOp] = useState("×");
  return (
    <details className="panel">
      <summary>
        <Calculator size={18} />
        {t("Desk calculator", "حاسبة المكتب")}
      </summary>
      <form
        className="calculator"
        onSubmit={(e) => {
          e.preventDefault();
          void act("calculate", {
            left: Number(a),
            right: Number(b),
            operator: op,
          });
        }}
      >
        <label>
          {t("First value", "القيمة الأولى")}
          <input
            required
            type="number"
            step="any"
            value={a}
            onChange={(e) => setA(e.target.value)}
          />
        </label>
        <label>
          {t("Operation", "العملية")}
          <select value={op} onChange={(e) => setOp(e.target.value)}>
            {["+", "−", "×", "÷"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          {t("Second value", "القيمة الثانية")}
          <input
            required
            type="number"
            step="any"
            value={b}
            onChange={(e) => setB(e.target.value)}
          />
        </label>
        <button className="primary">=</button>
        <output>{s.state.calculator?.value ?? "—"}</output>
      </form>
    </details>
  );
}
function CashFlow({ s, act }: { s: Session; act: Act }) {
  const t = useT();
  const [sheet, set] = useDraft(s.id + "sheet", s.state.sheet),
    [shortfall, setShort] = useDraft(s.id + "shortfall", s.state.shortfall);
  return (
    <section className="panel">
      <h3>
        <Receipt size={18} />
        {t("Three-month worksheet", "ورقة عمل لثلاثة أشهر")}
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void act("submit_cash_flow", { sheet, shortfall });
        }}
      >
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>{t("Cash flow · JOD", "التدفق النقدي · دينار")}</th>
                {[1, 2, 3].map((i) => (
                  <th key={i}>
                    {t("Month", "شهر")} {i}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(rowNames).map(([key, names]) => (
                <tr key={key}>
                  <th>{t(...names)}</th>
                  {sheet[key].map((v, i) => (
                    <td key={i}>
                      <input
                        aria-label={t(...names) + " " + (i + 1)}
                        type="number"
                        step="any"
                        required
                        value={v ?? ""}
                        onChange={(e) =>
                          set({
                            ...sheet,
                            [key]: sheet[key].map((x, j) =>
                              j === i
                                ? e.target.value === ""
                                  ? null
                                  : Number(e.target.value)
                                : x,
                            ),
                          })
                        }
                        onBlur={() => {
                          if (sheet[key][i] !== s.state.sheet[key][i])
                            void act("save_cell", {
                              row: key,
                              month: i + 1,
                              value: sheet[key][i],
                            });
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Months
          title={t("Cash shortfall months", "أشهر العجز النقدي")}
          value={shortfall}
          onChange={setShort}
        />
        <button className="primary">
          {t("File forecast", "تسجيل التوقعات")}
        </button>
      </form>
      <BalanceChart
        title={t(
          "Your entered closing balances",
          "الأرصدة الختامية التي أدخلتها",
        )}
        values={sheet.closing}
      />
    </section>
  );
}
function CostChart({ data }: { data: Session["state"]["data"] }) {
  const t = useT();
  const maximumCups = Math.ceil(Math.max(...data.sales) / 50) * 50;
  const revenue = (cups: number) => cups * data.price;
  const cost = (cups: number) => data.fixed + cups * data.variable;
  const maximumJod = Math.max(1, revenue(maximumCups), cost(maximumCups));
  const y = (amount: number) => 150 - (amount / maximumJod) * 130;

  return (
    <div className="be-plot">
      <h4>
        {t(
          "Revenue and total cost after your calculation",
          "الإيراد والتكلفة بعد إدخال حسابك",
        )}
      </h4>
      <svg
        viewBox="0 0 420 180"
        role="img"
        aria-label={t(
          "Revenue and cost across sales volumes",
          "الإيراد والتكلفة حسب المبيعات",
        )}
      >
        <line x1="30" y1="150" x2="400" y2="150" stroke="#95a39c" />
        <line x1="30" y1="20" x2="30" y2="150" stroke="#95a39c" />
        <polyline
          data-series="revenue"
          points={`30,${y(0)} 400,${y(revenue(maximumCups))}`}
          stroke="var(--link)"
          strokeWidth="3"
          fill="none"
        />
        <polyline
          data-series="cost"
          points={`30,${y(cost(0))} 400,${y(cost(maximumCups))}`}
          stroke="var(--warning)"
          strokeWidth="3"
          strokeDasharray="6 4"
          fill="none"
        />
        <text x="30" y="172">
          0
        </text>
        <text x="400" y="172" textAnchor="end">
          {maximumCups} {t("cups", "كوب")}
        </text>
        <text x="30" y="14">
          {maximumJod} JOD
        </text>
      </svg>
      <p className="plot-key">
        <span>{t("Revenue", "الإيراد")}</span>
        <span>{t("Total cost", "التكلفة الكلية")}</span>
      </p>
      <table>
        <thead>
          <tr>
            <th>{t("Cups", "أكواب")}</th>
            <th>{t("Revenue", "الإيراد")}</th>
            <th>{t("Total cost", "التكلفة الكلية")}</th>
          </tr>
        </thead>
        <tbody>
          {[...new Set([0, ...data.sales, maximumCups])].map((cups) => (
            <tr key={cups}>
              <td>{cups}</td>
              <td>{revenue(cups)} JOD</td>
              <td>{cost(cups)} JOD</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function BreakEven({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    [v, set] = useDraft(s.id + "be", {
      contribution: s.state.be?.contribution?.toString() || "",
      units: s.state.be?.units?.toString() || "",
      below: s.state.be?.below || [],
      fixedClass: s.state.be?.fixedClass || "fixed",
      variableClass: s.state.be?.variableClass || "fixed",
    });
  return (
    <section className="panel">
      <h3>
        <ChartNoAxesCombined size={18} />
        {t("Cost and sales analysis", "تحليل التكاليف والمبيعات")}
      </h3>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void act("submit_break_even", {
            ...v,
            contribution: Number(v.contribution),
            units: Number(v.units),
          });
        }}
      >
        <div className="fields">
          {(["fixedClass", "variableClass"] as const).map((k, i) => (
            <label key={k}>
              {i === 0
                ? t("600 JOD per month", "600 دينار شهرياً")
                : t("2 JOD per cup", "ديناران لكل كوب")}
              <select
                value={v[k]}
                onChange={(e) => set({ ...v, [k]: e.target.value })}
              >
                <option value="fixed">{t("Fixed cost", "تكلفة ثابتة")}</option>
                <option value="variable">
                  {t("Variable cost", "تكلفة متغيرة")}
                </option>
              </select>
            </label>
          ))}
        </div>
        <div className="fields">
          {(["contribution", "units"] as const).map((k, i) => (
            <label key={k}>
              {i === 0
                ? t("Contribution per cup · JOD", "المساهمة لكل كوب · دينار")
                : t("Break-even · whole cups", "نقطة التعادل · أكواب كاملة")}
              <input
                required
                type="number"
                step={i === 0 ? "any" : "1"}
                value={v[k]}
                onChange={(e) => set({ ...v, [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <Months
          title={t("Months below break-even", "الأشهر دون نقطة التعادل")}
          value={v.below}
          onChange={(below) => set({ ...v, below })}
        />
        <button className="primary">
          {t("File calculation", "تسجيل الحساب")}
        </button>
      </form>
      {s.state.be && (
        <div>
          <CostChart data={s.state.data} />
          <p>
            {t("Your entered threshold", "نقطة التعادل المدخلة")} ·{" "}
            {s.state.be.units} {t("cups", "كوب")}
          </p>
        </div>
      )}
    </section>
  );
}
const options: Record<string, [string, string, string, string]> = {
  raise_price: [
    "Raise price to 5.5 JOD",
    "رفع السعر إلى 5.5 دينار",
    "Demand may fall. This model holds volume constant.",
    "قد ينخفض الطلب. يفترض النموذج ثبات المبيعات.",
  ],
  cut_fixed_costs: [
    "Reduce monthly fixed costs by 100 JOD",
    "خفض التكاليف الثابتة 100 دينار شهرياً",
    "Service quality may suffer.",
    "قد تتأثر جودة الخدمة.",
  ],
  negotiate_suppliers: [
    "Negotiate a 1.5 JOD variable cost",
    "التفاوض لتكلفة متغيرة 1.5 دينار",
    "The supplier may decline.",
    "قد يرفض المورد.",
  ],
  speed_up_collection: [
    "Collect the 200 JOD on time",
    "تحصيل 200 دينار في موعدها",
    "Pressuring the customer may affect the relationship.",
    "قد يؤثر الضغط على العلاقة مع العميل.",
  ],
  short_term_overdraft: [
    "Arrange 250 JOD financing",
    "ترتيب تمويل بقيمة 250 دينار",
    "Repay 250 JOD plus 10 JOD cost in Month 2.",
    "تُسدد 250 ديناراً مع تكلفة 10 دنانير في الشهر الثاني.",
  ],
  delay_spending: [
    "Move 100 JOD spending to Month 2",
    "تأجيل إنفاق 100 دينار للشهر الثاني",
    "Later operations may be affected.",
    "قد تتأثر العمليات لاحقاً.",
  ],
};
function Risk({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    [rev, setRev] = useDraft(
      s.id + "revised",
      (s.state.revised || ["", "", ""]).map(String),
    ),
    [selected, setSel] = useState(s.state.explored?.id || "raise_price"),
    [note, setNote] = useDraft(
      s.id + "decision-note",
      s.state.decision?.text || "",
    );
  const p = s.state.explored;
  const scale = p
    ? Math.max(
        1,
        ...p.before.balances.map(Math.abs),
        ...p.after.balances.map(Math.abs),
      )
    : undefined;
  return (
    <>
      <section className="panel">
        <h3>
          <MessageSquare size={18} />
          {t("Message from the café owner", "رسالة من مالك المقهى")}
        </h3>
        <blockquote>
          {t(
            "A catering customer will pay 200 JOD from Month 1 in Month 2 instead. Please review our cash position.",
            "سيدفع عميل تموين 200 دينار من الشهر الأول في الشهر الثاني. يرجى مراجعة وضع السيولة.",
          )}
        </blockquote>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void act("submit_revised_forecast", { balances: rev.map(Number) });
          }}
        >
          <div className="fields three">
            {rev.map((v, i) => (
              <label key={i}>
                {t("Revised closing balance", "الرصيد الختامي المعدل")} {i + 1}
                <input
                  required
                  type="number"
                  step="any"
                  value={v}
                  onChange={(e) =>
                    setRev(rev.map((x, j) => (j === i ? e.target.value : x)))
                  }
                />
              </label>
            ))}
          </div>
          <button className="primary">
            {t("File revised forecast", "تسجيل التوقعات المعدلة")}
          </button>
        </form>
      </section>
      <section className="panel">
        <h3>{t("Decision simulator", "محاكي القرار")}</h3>
        <label>
          {t("Explore an intervention", "استكشف تدخلاً")}
          <select value={selected} onChange={(e) => setSel(e.target.value)}>
            {Object.entries(options).map(([id, v]) => (
              <option value={id} key={id}>
                {t(v[0], v[1])}
              </option>
            ))}
          </select>
        </label>
        <p>{t(options[selected][2], options[selected][3])}</p>
        <button
          disabled={!s.state.revised}
          onClick={() => act("explore_decision", { decision: selected })}
        >
          {t("Project consequences", "حساب النتائج")}
        </button>
        {p && (
          <>
            <p className="eyebrow">{t(options[p.id][0], options[p.id][1])}</p>
            <BalanceChart
              values={p.before.balances}
              scale={scale}
              title={t(
                "Post-shock model before intervention",
                "نموذج ما بعد تأخر الدفع وقبل التدخل",
              )}
            />
            <BalanceChart
              values={p.after.balances}
              scale={scale}
              title={t("Projected after intervention", "التوقع بعد التدخل")}
            />
            <div className="metrics">
              <Metric
                name={t(
                  "Remaining first-month shortfall",
                  "عجز الشهر الأول المتبقي",
                )}
                value={p.after.shortfall + " JOD"}
              />
              <Metric
                name={t(
                  "Operating break-even · cups",
                  "التعادل التشغيلي · أكواب",
                )}
                value={
                  (p.before.threshold ?? "—") +
                  " → " +
                  (p.after.threshold ?? "—")
                }
              />
            </div>
            <label>
              {t(
                "Why this decision? Explain its benefit, drawback and your priority.",
                "لماذا هذا القرار؟ اشرح فائدته وعيبه وأولويتك.",
              )}
              <textarea
                dir="auto"
                rows={4}
                maxLength={2000}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <button
              className="primary"
              disabled={!note.trim() || p.id !== selected}
              onClick={() =>
                act("choose_decision", { decision: p.id, text: note })
              }
            >
              {t("Commit decision", "اعتماد القرار")}
            </button>
          </>
        )}
        {s.state.decision && (
          <p>
            {t("Committed", "المعتمد")} ·{" "}
            {t(
              ...(options[s.state.decision.id].slice(0, 2) as [string, string]),
            )}
          </p>
        )}
      </section>
    </>
  );
}
export function FinanceTools({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    d = s.state.data;
  return (
    <>
      <section className="ledger">
        <h3>{t("Café ledger", "سجل المقهى")}</h3>
        <div className="metrics">
          <Metric
            name={t("Opening cash", "النقد الافتتاحي")}
            value={d.opening + " JOD"}
          />
          <Metric
            name={t("Monthly fixed cost", "التكلفة الثابتة الشهرية")}
            value={d.fixed + " JOD"}
          />
          <Metric
            name={t(
              "Price / variable cost per cup",
              "السعر / التكلفة المتغيرة للكوب",
            )}
            value={d.price + " / " + d.variable + " JOD"}
          />
        </div>
        <p>
          {t("Expected cups sold", "الأكواب المتوقعة")} · {d.sales.join(" / ")}{" "}
          · {t("Months 1–3", "الأشهر 1–3")}
        </p>
        <small>
          {t(
            "Base scenario assumes collection and payment in the same month.",
            "يفترض السيناريو الأساسي التحصيل والدفع في الشهر نفسه.",
          )}
        </small>
      </section>
      <Calculate s={s} act={act} />
      {s.mission === "CF" ? (
        <CashFlow s={s} act={act} />
      ) : s.mission === "BE" ? (
        <BreakEven s={s} act={act} />
      ) : (
        <Risk s={s} act={act} />
      )}
    </>
  );
}
