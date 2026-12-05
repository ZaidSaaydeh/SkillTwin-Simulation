import { test } from "node:test";
import assert from "node:assert/strict";
import { blankNetwork, network } from "../server/network.mjs";
import {
  blankBusiness,
  forecast,
  business,
  scenario,
} from "../server/business.mjs";
const pair = { from: "Switch", to: "PC1" };
function wired() {
  const n = blankNetwork();
  for (const [idx, dev] of [
    "PC1",
    "PC2",
    "Server",
    "Router",
    "Printer",
  ].entries()) {
    network(n, "NET1", "connect", { from: "Switch", to: dev });
    network(n, "NET2", "configure_ip", {
      device: dev,
      address: "192.168.1." + (idx + 1),
      gateway: "192.168.1.4",
    });
  }
  return n;
}
const pin = (s, source = "PC1", to = "Server") =>
  network(s, "NET3", "terminal", { source, command: "ping " + to });
test("Four required pings, cache invalidation, missing paths and duplicate cable", () => {
  const s = wired();
  for (const [a, b] of [
    ["PC1", "Server"],
    ["PC2", "Server"],
    ["PC1", "PC2"],
    ["PC1", "Router"],
  ])
    assert.equal(pin(s, a, b).detail.result, "success");
  assert.throws(() => network(s, "NET1", "connect", pair));
  const res = network(s, "NET1", "remove_cable", pair);
  assert.deepEqual(res.log.at(-1).value, {});
  assert.equal(pin(s).code, "no_path");
});
test("Only infrastructure forwards traffic", () => {
  const s = wired();
  network(s, "NET1", "remove_cable", pair);
  network(s, "NET1", "connect", { from: "PC1", to: "Printer" });
  assert.equal(pin(s).code, "no_path");
});
test("Addressing, gateway independence, malformed and unsupported inputs", () => {
  const s = wired(),
    ip = (address, gateway) =>
      network(s, "NET2", "configure_ip", { device: "PC1", address, gateway });
  ip("192.168.1.2", "192.168.1.4");
  assert.equal(pin(s).code, "duplicate_address");
  ip("10.0.1.8", "192.168.1.4");
  assert.equal(pin(s).code, "outside_subnet");
  ip("192.168.1.020", "192.168.1.99");
  assert.equal(s.ips.PC1, "192.168.1.20");
  assert.equal(pin(s).code, "ping_reply");
  assert.throws(() => ip("bad", ""), /invalid_ip/);
  assert.throws(() =>
    network(s, "NET1", "connect", { from: "Unknown", to: "PC1" }),
  );
  assert.throws(() =>
    network(s, "NET1", "connect", { from: "PC1", to: "PC1" }),
  );
  assert.throws(() =>
    network(s, "NET3", "terminal", { source: "PC1", command: "anything else" }),
  );
  assert.throws(() =>
    network(s, "NET3", "terminal", {
      source: "PC1",
      command: "ping Server",
      result: "success",
    }),
  );
});
test("Explicit unsafe action, correction and group permission preview", () => {
  const s = wired(),
    sec = (a, p = {}) => network(s, "NET4", a, p);
  assert.equal(sec("disable_firewall").tone, "warning");
  assert.equal(sec("enable_firewall").log[0].name, "enable_firewall");
  sec("create_user_accounts", { account: "Clerk", group: "Accounts" });
  sec("set_permissions_everyone_full_control");
  assert.equal(
    sec("test_access", { account: "Receptionist" }).detail.access,
    "full",
  );
  sec("set_folder_permissions", { group: "Accounts", permission: "edit" });
  assert.equal(
    sec("test_access", { account: "Receptionist" }).detail.access,
    "denied",
  );
  assert.equal(sec("test_access", { account: "Clerk" }).detail.access, "edit");
  assert.equal(network(s, "NET5", "collect_user_feedback", {}).detail.links, 5);
});
for (const [decision, expected, threshold] of [
  [null, [-250, 10, 190], 200],
  ["raise_price", [-175, 195, 505], 172],
  ["negotiate_suppliers", [-175, 195, 505], 172],
  ["cut_fixed_costs", [-150, 210, 490], 167],
  ["speed_up_collection", [-50, 10, 190], 200],
  ["short_term_overdraft", [0, 0, 180], 200],
  ["delay_spending", [-150, 10, 190], 200],
])
  test("Financial projection " + (decision || "late payment"), () => {
    const x = forecast(scenario, true, decision);
    assert.deepEqual(x.balances, expected);
    assert.equal(x.threshold, threshold);
  });
test("Base case, changed assumptions, zero or negative contribution", () => {
  assert.deepEqual(forecast(scenario), {
    balances: [-50, 10, 190],
    contribution: 3,
    threshold: 200,
    shortfall: 50,
  });
  assert.deepEqual(
    forecast({ ...scenario, opening: 25, fixed: 8, sales: [4, 5, 6] }).balances,
    [29, 36, 46],
  );
  for (const price of [1, 2])
    assert.equal(forecast({ ...scenario, price }).threshold, null);
});
test("Revised inputs survive alternative exploration independently and final decision matches claim", () => {
  const s = blankBusiness(),
    run = (a, p) => business(s, "RISK", a, p);
  assert.throws(() => run("explore_decision", { decision: "raise_price" }));
  run("submit_revised_forecast", { balances: [-15, 12, 10] });
  run("explore_decision", { decision: "raise_price" });
  run("explore_decision", { decision: "short_term_overdraft" });
  assert.deepEqual(s.revised, [-15, 12, 10]);
  assert.deepEqual(s.explored.after.balances, [0, 0, 180]);
  assert.throws(() =>
    run("choose_decision", { decision: "raise_price", text: "reason" }),
  );
  const r = run("choose_decision", {
    decision: "short_term_overdraft",
    text: "My reason",
  });
  assert.equal(r.log[2].text, "My reason");
  assert.deepEqual(s.data, scenario);
});
