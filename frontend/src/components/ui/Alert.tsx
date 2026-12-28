import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";

type Tone = "error" | "warning" | "success" | "info";

const TONES: Record<Tone, { box: string; icon: string; Icon: typeof Info }> = {
  error: { box: "border-bad bg-bad-soft", icon: "text-bad", Icon: AlertCircle },
  warning: { box: "border-warn bg-warn-soft", icon: "text-warn", Icon: AlertTriangle },
  success: { box: "border-ok bg-ok-soft", icon: "text-ok", Icon: CheckCircle2 },
  info: { box: "border-info bg-info-soft", icon: "text-info", Icon: Info },
};

export function Alert({
  tone = "info",
  title,
  children,
}: {
  tone?: Tone;
  title?: string;
  children: ReactNode;
}) {
  const { box, icon, Icon } = TONES[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex gap-3 rounded border-l-4 px-4 py-3 text-ink ${box}`}
    >
      <Icon size={22} className={`mt-0.5 shrink-0 ${icon}`} aria-hidden="true" />
      <div className="min-w-0">
        {title ? <p className="font-bold">{title}</p> : null}
        <div className={title ? "mt-1" : ""}>{children}</div>
      </div>
    </div>
  );
}
