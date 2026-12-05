import {
  check,
  choice,
  devices,
  fields,
  action,
  record,
  result,
} from "./common.mjs";
const hosts = devices.filter((x) => x !== "Switch");
const groups = ["Accounts", "Reception"];
const accounts = ["Clerk", "Receptionist"];
function ipv4(value) {
  check(
    typeof value === "string" &&
      /^\d{1,3}(\.\d{1,3}){3}$/.test(value) &&
      value.split(".").every((x) => Number(x) <= 255),
    "invalid_ip",
  );
  return value.split(".").map(Number).join(".");
}
function addressIssue(s, id) {
  const ip = s.ips[id];
  if (!ip) return "no_address";
  if (
    !ip.startsWith("192.168.1.") ||
    [0, 255].includes(Number(ip.split(".")[3]))
  )
    return "outside_subnet";
  if (Object.values(s.ips).filter((v) => v === ip).length > 1)
    return "duplicate_address";
  return null;
}
function hasPath(links, source, target) {
  const queue = [source],
    seen = new Set(queue);
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    for (const edge of links) {
      if (!edge.includes(node)) continue;
      const next = edge[0] === node ? edge[1] : edge[0];
      if (next === target) return true;
      if (!seen.has(next) && ["Switch", "Router"].includes(next)) {
        queue.push(next);
        seen.add(next);
      }
    }
  }
  return source === target;
}
export const blankNetwork = () => ({
  links: [],
  ips: {},
  gateway: "",
  pings: {},
  networkRevision: 0,
  security: {
    firewall: false,
    password: false,
    accounts: {},
    permission: "closed",
    group: "Accounts",
  },
  feedback: null,
});
function invalidate(s, log) {
  s.networkRevision++;
  s.pings = {};
  log.push(record("NET3", "ping_results", {}));
}
export function network(s, t, a, p) {
  if (t === "NET1" && ["connect", "remove_cable"].includes(a)) {
    fields(p, ["from", "to"]);
    const from = choice(p.from, devices),
      to = choice(p.to, devices);
    check(from !== to, "self_link");
    const i = s.links.findIndex(
      (edge) => edge.includes(from) && edge.includes(to),
    );
    const add = a === "connect";
    check(add ? i < 0 : i >= 0, add ? "duplicate_link" : "missing_link");
    if (add) s.links.push([from, to]);
    else s.links.splice(i, 1);
    const log = add ? [action(t, a)] : [];
    log.push(record(t, "topology", s.links));
    invalidate(s, log);
    return result(
      add ? "cable_added" : "cable_removed",
      { from, to, count: s.links.length },
      log,
    );
  }
  if (t === "NET2" && a === "configure_ip") {
    fields(p, ["device", "address", "gateway"]);
    const dev = choice(p.device, hosts),
      ip = ipv4(p.address),
      gw = p.gateway === "" ? "" : ipv4(p.gateway);
    const changed = ip !== s.ips[dev] || gw !== s.gateway;
    s.ips[dev] = ip;
    s.gateway = gw;
    const log = [
      action(t, a),
      record(t, "ip_addresses", s.ips),
      record(t, "gateway", gw),
    ];
    if (changed) invalidate(s, log);
    const issue =
      addressIssue(s, dev) ||
      (s.ips.Router && gw !== s.ips.Router ? "gateway_mismatch" : null);
    return result(
      issue || "ip_applied",
      { device: dev, address: ip, gateway: gw },
      log,
      issue ? "warning" : "saved",
    );
  }
  if (t === "NET3" && a === "terminal") {
    fields(p, ["source", "command"]);
    const src = choice(p.source, hosts);
    check(
      typeof p.command === "string" && p.command.length <= 64,
      "invalid_command",
    );
    const cmd = p.command.trim();
    if (/^ipconfig$/i.test(cmd))
      return result(
        "ipconfig",
        {
          source: src,
          address: s.ips[src] || "—",
          gateway: s.gateway || "—",
          connected: s.links.some((edge) => edge.includes(src)),
          subnet: "255.255.255.0",
        },
        [action(t, "ipconfig")],
      );
    const match = /^ping\s+(Router|Server|PC1|PC2|Printer)$/i.exec(cmd);
    check(match, "invalid_command");
    const dest = hosts.find((v) => v.toLowerCase() === match[1].toLowerCase());
    const issue =
      addressIssue(s, src) ||
      addressIssue(s, dest) ||
      (!hasPath(s.links, src, dest) ? "no_path" : null);
    const key = src + "->" + dest;
    s.pings[key] = issue ? "fail" : "success";
    return result(
      issue || "ping_reply",
      { pair: key, result: s.pings[key], networkRevision: s.networkRevision },
      [action(t, "ping"), record(t, "ping_results", s.pings)],
      issue ? "warning" : "saved",
    );
  }
  if (t === "NET4") {
    const sec = s.security;
    if (
      [
        "enable_firewall",
        "disable_firewall",
        "set_admin_password",
        "keep_default_admin_password",
      ].includes(a)
    ) {
      fields(p, []);
      const on = a === "enable_firewall" || a === "set_admin_password";
      if (a.endsWith("firewall")) sec.firewall = on;
      else sec.password = on;
      return result(a, {}, [action(t, a)], on ? "saved" : "warning");
    }
    if (a === "create_user_accounts") {
      fields(p, ["account", "group"]);
      const user = choice(p.account, accounts),
        group = choice(p.group, groups);
      check(sec.accounts[user] !== group, "already_assigned");
      sec.accounts[user] = group;
      return result(a, { account: user, group }, [action(t, a)]);
    }
    if (
      [
        "set_folder_permissions",
        "set_permissions_everyone_full_control",
      ].includes(a)
    ) {
      const all = a === "set_permissions_everyone_full_control";
      fields(p, all ? [] : ["group", "permission"]);
      sec.permission = all
        ? "everyone"
        : choice(p.permission, ["read", "edit"]);
      sec.group = all ? "Everyone" : choice(p.group, groups);
      return result(
        a,
        { permission: sec.permission, group: sec.group },
        [action(t, a)],
        all ? "warning" : "saved",
      );
    }
    if (a === "test_access") {
      fields(p, ["account"]);
      const user = choice(p.account, accounts);
      const access =
        sec.permission === "everyone"
          ? "full"
          : sec.accounts[user] === sec.group
            ? sec.permission
            : "denied";
      return result("access_test", { account: user, access });
    }
  }
  if (t === "NET5" && a === "collect_user_feedback") {
    fields(p, []);
    s.feedback = {
      revision: s.networkRevision,
      links: s.links.length,
      successful: Object.values(s.pings).filter((x) => x === "success").length,
    };
    return result(a, { ...s.feedback }, [action(t, a)]);
  }
  throw new Error("UNKNOWN_ACTION");
}
