import { AlertCircle, AlertTriangle, ArrowDown, CheckCircle2 } from "lucide-react";
import Link from "next/link";

import { domainFor, gaugeLayout, type GaugeSegment } from "@/lib/gauge";
import { formatNumber } from "@/lib/format";
import { PARAMETER_NAMES } from "@/lib/labels";
import type { GuidelineItem, GuidelineStatus } from "@/lib/types";

const STATUS_STYLE: Record<
  GuidelineStatus,
  { text: string; bg: string; Icon: typeof CheckCircle2 }
> = {
  within_acceptable: { text: "text-ok", bg: "bg-ok-soft", Icon: CheckCircle2 },
  within_permissible: { text: "text-warn", bg: "bg-warn-soft", Icon: AlertTriangle },
  above_permissible: { text: "text-bad", bg: "bg-bad-soft", Icon: AlertCircle },
  below_range: { text: "text-info", bg: "bg-info-soft", Icon: ArrowDown },
};

const SEGMENT_COLOUR: Record<GaugeSegment["kind"], string> = {
  below: "bg-info",
  acceptable: "bg-ok",
  permissible: "bg-warn",
  above: "bg-bad",
};

/** A bar split into the limit bands, with a tick where this reading falls. The text beside it
 * carries the same information, so the bar is decoration for assistive technology. */
export function LimitGauge({ item }: { item: GuidelineItem }) {
  const layout = gaugeLayout({
    value: item.value,
    acceptableMin: item.acceptable_min,
    acceptableMax: item.acceptable_max,
    permissibleMax: item.permissible_max,
    domain: domainFor(item.parameter),
  });
  return (
    <div className="relative mt-3 h-6" aria-hidden="true">
      <div className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-sm">
        {layout.segments.map((segment) => (
          <div
            key={segment.kind}
            className={`absolute inset-y-0 ${SEGMENT_COLOUR[segment.kind]}`}
            style={{ left: `${segment.from}%`, width: `${segment.to - segment.from}%` }}
          />
        ))}
      </div>
      <div
        className="absolute top-0 h-6 w-1.5 -translate-x-1/2 border-x-2 border-surface bg-ink"
        style={{ left: `${layout.marker}%` }}
      />
    </div>
  );
}

export function GuidelineList({ items }: { items: GuidelineItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-muted">
        No guideline limits are loaded on the server, so the readings could not be compared.
      </p>
    );
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((item) => {
        const style = STATUS_STYLE[item.status];
        const name = PARAMETER_NAMES[item.parameter] ?? item.parameter;
        return (
          <li key={item.parameter} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-bold">{name}</h3>
              <p className="text-lg font-bold">
                {formatNumber(item.value, 3)} <span className="text-sm font-normal text-muted">{item.unit}</span>
              </p>
            </div>
            <p className={`mt-2 inline-flex items-center gap-2 rounded px-2 py-1 text-sm font-bold ${style.bg} ${style.text}`}>
              <style.Icon size={18} aria-hidden="true" />
              {item.status_label}
            </p>
            <LimitGauge item={item} />
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
              <dt className="text-muted">Acceptable</dt>
              <dd>{item.acceptable}</dd>
              {item.permissible ? (
                <>
                  <dt className="text-muted">Permissible</dt>
                  <dd>{item.permissible}</dd>
                </>
              ) : null}
            </dl>
            <p className="mt-2 text-xs text-muted">
              {item.standard}
              {item.verified ? "" : ". This limit has not yet been checked against the published standard text."}
            </p>
            <p className="mt-2 text-sm">
              <Link
                href={`/health-and-guidelines#${item.parameter}`}
                className="font-bold text-primary underline underline-offset-2"
              >
                What this means for health, taste and appliances
              </Link>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
