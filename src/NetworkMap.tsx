import React, { useState } from "react";
import { Network, Cable, Unplug } from "lucide-react";
const points = [
  ["Router", 50, 16],
  ["Switch", 50, 47],
  ["Server", 18, 36],
  ["PC1", 17, 77],
  ["PC2", 61, 81],
  ["Printer", 83, 46],
] as const;
type Props = {
  links: string[][];
  act: (action: string, p: Record<string, unknown>) => Promise<boolean>;
  ar: boolean;
  busy: boolean;
};
export function NetworkMap({ links, act, ar, busy }: Props) {
  const [first, setFirst] = useState("");
  const t = (en: string, a: string) => (ar ? a : en);
  async function connect(from: string, to: string) {
    if (await act("connect", { from, to })) setFirst("");
  }
  function pick(id: string) {
    if (first && first !== id) void connect(first, id);
    else setFirst(first ? "" : id);
  }
  return (
    <>
      <section className="instrument">
        <header>
          <span>
            <Network size={18} /> {t("Topology canvas", "مخطط الشبكة")}
          </span>
          <b>
            {links.length} {t("cables", "كابلات")}
          </b>
        </header>
        <div className="network-map" dir="ltr">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {links.map(([a, b]) => {
              const x = points.find((p) => p[0] === a)!,
                y = points.find((p) => p[0] === b)!;
              return (
                <line
                  key={[a, b].sort().join()}
                  x1={x[1]}
                  y1={x[2]}
                  x2={y[1]}
                  y2={y[2]}
                />
              );
            })}
          </svg>
          {points.map(([id, x, y]) => (
            <button
              type="button"
              key={id}
              aria-pressed={first === id}
              data-connected={links.some((pair) => pair.includes(id))}
              aria-description={
                first === id
                  ? t("Selected cable end", "طرف الكابل المحدد")
                  : links.some((pair) => pair.includes(id))
                    ? t("Cabled", "موصول بكابل")
                    : t("No cable", "بلا كابل")
              }
              className={"device " + (first === id ? "selected" : "")}
              style={{ left: x + "%", top: y + "%" }}
              disabled={busy}
              draggable={!busy}
              onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const source = e.dataTransfer.getData("text/plain");
                if (points.some((p) => p[0] === source))
                  void connect(source, id);
              }}
              onClick={() => pick(id)}
            >
              <img src={"/equipment/" + id + ".svg"} alt="" draggable={false} />
              <b>{id}</b>
            </button>
          ))}
        </div>
        <footer aria-live="polite">
          <Cable size={16} />
          {first
            ? first +
              " · " +
              t(
                "Select the other end of the cable.",
                "اختر الطرف الآخر للكابل.",
              )
            : t(
                "Select two devices to lay a cable, or drag between them.",
                "اختر جهازين لتوصيل كابل أو اسحب بينهما.",
              )}
        </footer>
      </section>
      {links.length > 0 && (
        <div className="cables">
          {links.map(([from, to]) => (
            <button
              disabled={busy}
              key={[from, to].sort().join()}
              title={t("Remove cable", "إزالة الكابل")}
              aria-label={
                t("Remove cable", "إزالة الكابل") + " " + from + " " + to
              }
              onClick={() => act("remove_cable", { from, to })}
            >
              <Unplug size={15} />
              {from} ↔ {to}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
