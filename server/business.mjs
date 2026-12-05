import {
  action,
  check,
  choice,
  claim,
  fields,
  numeric,
  record,
  result,
} from "./common.mjs";
export const scenario = {
  opening: 100,
  fixed: 600,
  price: 5,
  variable: 2,
  sales: [150, 220, 260],
  delay: 200,
};
export const decisions = [
  "raise_price",
  "cut_fixed_costs",
  "negotiate_suppliers",
  "speed_up_collection",
  "short_term_overdraft",
  "delay_spending",
];
export const rows = [
  "opening",
  "inflows",
  "fixed",
  "variable",
  "outflows",
  "net",
  "closing",
];
export const blankBusiness = () => ({
  data: structuredClone(scenario),
  sheet: Object.fromEntries(rows.map((k) => [k, [null, null, null]])),
  shortfall: [],
  be: null,
  revised: null,
  explored: null,
  decision: null,
  calculator: null,
  submittedCF: false,
});
export function forecast(d, shock = false, decision = null) {
  let { price, variable, fixed, opening } = d;
  if (decision === "raise_price") price += 0.5;
  if (decision === "cut_fixed_costs") fixed -= 100;
  if (decision === "negotiate_suppliers") variable -= 0.5;
  const contribution = price - variable,
    threshold = contribution > 0 ? Math.ceil(fixed / contribution) : null;
  const balances = d.sales.map((qty, i) => {
    const timing = i === 0 ? -1 : i === 1 ? 1 : 0;
    let cash = qty * price - fixed - qty * variable;
    if (shock && decision !== "speed_up_collection") cash += timing * d.delay;
    if (decision === "short_term_overdraft")
      cash += i === 0 ? 250 : i === 1 ? -260 : 0;
    if (decision === "delay_spending") cash -= timing * 100;
    opening += cash;
    return opening;
  });
  return {
    balances,
    contribution,
    threshold,
    shortfall: Math.max(0, -balances[0]),
  };
}
function months(m) {
  check(
    Array.isArray(m) &&
      m.length <= 3 &&
      new Set(m).size === m.length &&
      m.every((x) => [1, 2, 3].includes(x)),
  );
  return [...m].sort();
}
function triple(a) {
  check(Array.isArray(a) && a.length === 3);
  return a.map(numeric);
}
function sheet(p) {
  fields(p, rows);
  check(rows.every((k) => Object.hasOwn(p, k)));
  return Object.fromEntries(rows.map((k) => [k, triple(p[k])]));
}
export function business(s, t, a, p) {
  if (["CF", "BE", "RISK"].includes(t) && a === "calculate") {
    fields(p, ["left", "right", "operator"]);
    const x = numeric(p.left),
      y = numeric(p.right);
    choice(p.operator, ["+", "−", "×", "÷"]);
    check(p.operator !== "÷" || y !== 0, "divide_zero");
    const value = {
      "+": () => x + y,
      "−": () => x - y,
      "×": () => x * y,
      "÷": () => x / y,
    }[p.operator]();
    check(Number.isFinite(value));
    s.calculator = { ...p, value };
    return result("calculated", s.calculator);
  }
  if (t === "CF" && a === "save_cell") {
    fields(p, ["row", "month", "value"]);
    const key = choice(p.row, rows),
      i = choice(p.month, [1, 2, 3]) - 1;
    s.sheet[key][i] = p.value === null ? null : numeric(p.value);
    const log =
      key === "closing" && s.submittedCF
        ? [record(t, "closing_balance_m" + (i + 1), s.sheet[key][i])]
        : [];
    return result("cell_saved", { ...p }, log);
  }
  if (t === "CF" && a === "submit_cash_flow") {
    fields(p, ["sheet", "shortfall"]);
    s.sheet = sheet(p.sheet);
    s.shortfall = months(p.shortfall);
    s.submittedCF = true;
    const log = [
      action(t, a),
      ...s.sheet.closing.map((v, i) =>
        record(t, "closing_balance_m" + (i + 1), v),
      ),
      record(t, "shortfall_months", s.shortfall),
    ];
    return result("forecast_filed", { balances: s.sheet.closing }, log);
  }
  if (t === "BE" && a === "submit_break_even") {
    fields(p, [
      "contribution",
      "units",
      "below",
      "fixedClass",
      "variableClass",
    ]);
    s.be = {
      contribution: numeric(p.contribution),
      units: numeric(p.units),
      below: months(p.below),
      fixedClass: choice(p.fixedClass, ["fixed", "variable"]),
      variableClass: choice(p.variableClass, ["fixed", "variable"]),
    };
    return result(
      s.be.contribution <= 0 ? "nonpositive_contribution" : "threshold_filed",
      { units: s.be.units },
      [
        action(t, a),
        record(t, "break_even_units", s.be.units),
        record(t, "below_break_even_months", s.be.below),
      ],
      s.be.contribution <= 0 ? "warning" : "saved",
    );
  }
  if (t === "RISK" && a === "submit_revised_forecast") {
    fields(p, ["balances"]);
    s.revised = triple(p.balances);
    s.explored = null;
    return result("revised_filed", { balances: s.revised }, [
      action(t, a),
      record(t, "revised_closing_balance_m1", s.revised[0]),
      record(t, "revised_closing_balance_m2", s.revised[1]),
    ]);
  }
  if (t === "RISK" && ["explore_decision", "choose_decision"].includes(a)) {
    fields(p, a === "choose_decision" ? ["decision", "text"] : ["decision"]);
    const id = choice(p.decision, decisions);
    check(s.revised, "revise_first");
    if (a === "explore_decision") {
      s.explored = {
        id,
        before: forecast(s.data, true),
        after: forecast(s.data, true, id),
      };
      return result("projection_run", { decision: id, ...s.explored.after });
    }
    check(s.explored?.id === id, "explore_first");
    const explanation = claim(t, p.text);
    s.decision = { id, text: p.text };
    return result("decision_filed", { decision: id }, [
      action(t, a),
      record(t, "decision", id),
      explanation,
    ]);
  }
  throw new Error("UNKNOWN_ACTION");
}
