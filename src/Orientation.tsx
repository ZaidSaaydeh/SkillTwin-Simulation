import { useId, useRef } from "react";
import { Compass } from "lucide-react";
import { instructions, tasks, titles, useT } from "./model";

export function Orientation({ unit }: { unit: string }) {
  const t = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  return (
    <div className="orientation">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <Compass size={17} />
        {t("How to use your workbench", "كيفية استخدام مساحة العمل")}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId}>
        <h2 id={titleId}>{t("Workbench guide", "دليل مساحة العمل")}</h2>
        <p>
          {t(
            "Revisit any open mission, record your reasoning in Field notes, and use the inspector for evidence and optional hints.",
            "يمكنك العودة إلى المهام، وتسجيل أسبابك في ملاحظات العمل، وفتح المفتّش للأدلة والتلميحات الاختيارية.",
          )}
        </p>
        <dl>
          {tasks[unit].map((id) => (
            <div key={id}>
              <dt>
                <bdi>{id}</bdi> · {t(...titles[id])}
              </dt>
              <dd>{t(...instructions[id])}</dd>
            </div>
          ))}
        </dl>
        <form method="dialog">
          <button autoFocus className="primary">
            {t("Close guide", "إغلاق الدليل")}
          </button>
        </form>
      </dialog>
    </div>
  );
}
