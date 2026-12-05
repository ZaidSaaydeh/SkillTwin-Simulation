import test from "node:test";
import assert from "node:assert/strict";
import { blankBusiness, business } from "../server/business.mjs";
test("Editing a filed closing balance updates the latest assessment record", () => {
  const s = blankBusiness();
  const sheet = Object.fromEntries(
    Object.keys(s.sheet).map((k) => [k, [1, 2, 3]]),
  );
  business(s, "CF", "submit_cash_flow", { sheet, shortfall: [1] });
  const out = business(s, "CF", "save_cell", {
    row: "closing",
    month: 1,
    value: -80,
  });
  assert.equal(out.log[0].name, "closing_balance_m1");
  assert.equal(out.log[0].value, -80);
  const cleared = business(s, "CF", "save_cell", {
    row: "closing",
    month: 1,
    value: null,
  });
  assert.equal(cleared.log[0].value, null);
});
