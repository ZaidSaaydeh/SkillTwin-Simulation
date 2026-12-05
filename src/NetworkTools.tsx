import React, { useState } from "react";
import {
  Terminal,
  Shield,
  Network,
  MessageSquare,
  ArrowRight,
  Plug,
} from "lucide-react";
import { NetworkMap } from "./NetworkMap";
import { useT, type Session, type Act } from "./model";
import { Metric, useDraft } from "./shared";
import { label } from "./language";
const hosts = ["Router", "Server", "PC1", "PC2", "Printer"];
function Address({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    [dev, setDev] = useState("Router");
  const [addr, setAddr] = useDraft<Record<string, string>>(
      s.id + "addresses",
      s.state.ips,
    ),
    [gw, setGw] = useDraft(s.id + "gateway", s.state.gateway);
  return (
    <section className="panel">
      <h3>
        <Network size={19} />
        {t("Address console", "لوحة العناوين")}
      </h3>
      <div className="device-tabs">
        {hosts.map((h) => (
          <button aria-pressed={h === dev} onClick={() => setDev(h)} key={h}>
            {h}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void act("configure_ip", {
            device: dev,
            address: addr[dev] ?? s.state.ips[dev] ?? "",
            gateway: gw,
          });
        }}
      >
        <div className="fields">
          <label>
            {t("IPv4 address", "عنوان IPv4")}
            <input
              dir="ltr"
              required
              value={addr[dev] ?? s.state.ips[dev] ?? ""}
              placeholder="192.168.1.x"
              onChange={(e) => {
                setAddr({ ...addr, [dev]: e.target.value });
              }}
            />
          </label>
          <label>
            {t("Office default gateway", "البوابة الافتراضية للمكتب")}
            <input
              dir="ltr"
              value={gw}
              onChange={(e) => setGw(e.target.value)}
            />
          </label>
        </div>
        <button className="primary">
          {t("Apply configuration", "تطبيق الإعدادات")}
        </button>
      </form>
      <dl className="inventory">
        {hosts.map((h) => (
          <div key={h}>
            <dt>{h}</dt>
            <dd dir="ltr">{s.state.ips[h] || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
function Console({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    [src, srcSet] = useState("PC1"),
    [cmd, set] = useState("ipconfig");
  const output = s.events.filter((e) => e.action === "terminal").slice(-5);
  return (
    <section className="panel">
      <h3>
        <Terminal size={19} />
        {t("Virtual terminal", "الطرفية الافتراضية")}
      </h3>
      <label>
        {t("Source device", "الجهاز المصدر")}
        <select value={src} onChange={(e) => srcSet(e.target.value)}>
          {hosts.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <div className="terminal" dir="ltr" role="log">
        {output.length ? (
          output.map((e) => (
            <div key={e.id}>
              <em>
                {String(e.input.source)} &gt; {String(e.input.command)}
              </em>
              <p>
                {label(e.code, t)} · {Object.values(e.detail).join(" / ")}
              </p>
            </div>
          ))
        ) : (
          <span>{t("Ready for a command.", "جاهز لاستقبال الأمر.")}</span>
        )}
      </div>
      <form
        className="inline"
        onSubmit={(e) => {
          e.preventDefault();
          void act("terminal", { source: src, command: cmd });
        }}
      >
        <label>
          {t("Command", "الأمر")}
          <input dir="ltr" value={cmd} onChange={(e) => set(e.target.value)} />
        </label>
        <button className="primary">{t("Run command", "تنفيذ الأمر")}</button>
      </form>
      <h4>{t("Test shortcuts", "اختصارات الاختبار")}</h4>
      <div className="chips">
        <button
          onClick={() => {
            set("ipconfig");
            void act("terminal", { source: src, command: "ipconfig" });
          }}
        >
          ipconfig
        </button>
        {[
          ["PC1", "Server"],
          ["PC2", "Server"],
          ["PC1", "PC2"],
          ["PC1", "Router"],
        ].map(([source, to]) => (
          <button
            key={source + to}
            onClick={() => {
              srcSet(source);
              set("ping " + to);
              void act("terminal", { source, command: "ping " + to });
            }}
          >
            <span dir="ltr">
              {source} → {to}
            </span>
            <b>{s.state.pings[source + "->" + to] || "—"}</b>
          </button>
        ))}
      </div>
    </section>
  );
}
function Security({ s, act }: { s: Session; act: Act }) {
  const t = useT(),
    sec = s.state.security;
  const [account, user] = useState("Clerk"),
    [group, grp] = useState("Accounts"),
    [target, tar] = useState("Accounts"),
    [perm, permission] = useState("read");
  return (
    <section className="panel security">
      <h3>
        <Shield size={18} />
        {t("Security center", "مركز الأمان")}
      </h3>
      {[
        [
          t("Office firewall", "جدار المكتب الناري"),
          sec.firewall,
          t("Enabled", "مفعّل"),
          t("Disabled", "متوقف"),
          "enable_firewall",
          "disable_firewall",
        ],
        [
          t("Simulated admin credential", "اعتماد المدير الافتراضي"),
          sec.password,
          t("Changed", "تم تغييره"),
          t("Default", "افتراضي"),
          "set_admin_password",
          "keep_default_admin_password",
        ],
      ].map(([title, on, yes, no, a, b]) => (
        <div className="control-row" key={String(a)}>
          <div>
            <strong>{title}</strong>
            <small>{on ? yes : no}</small>
          </div>
          <div className="chips">
            <button onClick={() => act(String(a))}>
              {a === "enable_firewall"
                ? t("Enable", "تفعيل")
                : t("Change credential", "تغيير الاعتماد")}
            </button>
            <button onClick={() => act(String(b))}>
              {a === "enable_firewall"
                ? t("Disable", "إيقاف")
                : t("Use default", "استخدام الافتراضي")}
            </button>
          </div>
        </div>
      ))}
      <h4>{t("Virtual accounts", "حسابات افتراضية")}</h4>
      <div className="fields">
        <label>
          {t("Account", "الحساب")}
          <select value={account} onChange={(e) => user(e.target.value)}>
            <option>Clerk</option>
            <option>Receptionist</option>
          </select>
        </label>
        <label>
          {t("Group", "المجموعة")}
          <select value={group} onChange={(e) => grp(e.target.value)}>
            <option>Accounts</option>
            <option>Reception</option>
          </select>
        </label>
      </div>
      <button onClick={() => act("create_user_accounts", { account, group })}>
        {t("Assign account", "إسناد الحساب")}
      </button>
      <p>
        {Object.entries(sec.accounts)
          .map(([k, v]) => k + " → " + v)
          .join(" · ")}
      </p>
      <h4>{t("Accounts folder access", "صلاحيات مجلد الحسابات")}</h4>
      <div className="fields">
        <label>
          {t("Access group", "المجموعة المخوّلة")}
          <select value={target} onChange={(e) => tar(e.target.value)}>
            <option>Accounts</option>
            <option>Reception</option>
            <option>Everyone</option>
          </select>
        </label>
        <label>
          {t("Permission", "الصلاحية")}
          <select
            value={target === "Everyone" ? "full" : perm}
            onChange={(e) => permission(e.target.value)}
          >
            {target === "Everyone" ? (
              <option value="full">{t("Full control", "تحكم كامل")}</option>
            ) : (
              <>
                <option value="read">{t("Read", "قراءة")}</option>
                <option value="edit">{t("Edit", "تعديل")}</option>
              </>
            )}
          </select>
        </label>
      </div>
      <div className="chips">
        <button
          onClick={() =>
            target === "Everyone"
              ? act("set_permissions_everyone_full_control")
              : act("set_folder_permissions", {
                  group: target,
                  permission: perm,
                })
          }
        >
          {t("Apply permissions", "تطبيق الصلاحيات")}
        </button>
        <button onClick={() => act("test_access", { account })}>
          {t("Test access for", "اختبار وصول")} {account}
        </button>
      </div>
      <p>
        {t("Current access", "الصلاحية الحالية")} · {sec.group} /{" "}
        {sec.permission}
      </p>
    </section>
  );
}
export function NetworkTools({
  s,
  act,
  busy,
}: {
  s: Session;
  act: Act;
  busy: boolean;
}) {
  const t = useT();
  switch (s.mission) {
    case "NET1":
      return (
        <NetworkMap
          links={s.state.links}
          ar={s.lang === "ar"}
          act={act}
          busy={busy}
        />
      );
    case "NET2":
      return <Address s={s} act={act} />;
    case "NET3":
      return <Console s={s} act={act} />;
    case "NET4":
      return <Security s={s} act={act} />;
    default:
      return (
        <section className="panel">
          <h3>
            <MessageSquare size={18} />
            {t("Office handover", "تسليم شبكة المكتب")}
          </h3>
          <div className="metrics">
            <Metric
              name={t("Cables", "الكابلات")}
              value={s.state.links.length}
            />
            <Metric
              name={t("Assigned addresses", "العناوين المعيّنة")}
              value={Object.keys(s.state.ips).length}
            />
            <Metric
              name={t("Firewall", "الجدار الناري")}
              value={
                s.state.security.firewall ? t("On", "مفعّل") : t("Off", "متوقف")
              }
            />
          </div>
          <p>
            {t("Current tests", "الاختبارات الحالية")} ·{" "}
            {Object.entries(s.state.pings)
              .map(([k, v]) => k + " " + v)
              .join(" / ") || "—"}
          </p>
          <p>
            {t("Folder access", "وصول المجلد")} · {s.state.security.group} /{" "}
            {s.state.security.permission}
          </p>
          <button onClick={() => act("collect_user_feedback")}>
            <MessageSquare size={16} />
            {t("Ask the office manager", "اسأل مدير المكتب")}
          </button>
          {s.state.feedback && (
            <blockquote>
              {t(
                "“We want staff laptops to work in the meeting room next term. What would you change?”",
                "«نريد أن تعمل حواسيب الموظفين المحمولة في غرفة الاجتماعات الفصل القادم. ماذا تقترح؟»",
              )}
              <small>
                {t("Simulated client", "عميل افتراضي")} ·{" "}
                {t(
                  "Successful tests at consultation",
                  "اختبارات ناجحة وقت الاستشارة",
                )}
                : {s.state.feedback.successful}
              </small>
            </blockquote>
          )}
        </section>
      );
  }
}
