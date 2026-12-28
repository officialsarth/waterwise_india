"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CHART_INK } from "@/design/chart";
import { formatNumber } from "@/lib/format";

export type TrendSeries = { key: string; name: string; color: string; dash?: string };
export type TrendRow = { label: string } & Record<string, string | number | null>;

type Props = {
  rows: TrendRow[];
  series: TrendSeries[];
  yLabel: string;
  ariaLabel: string;
  zeroLine?: { label: string };
  decimals?: number;
};

/** Index of the last row that has a value for the series, so its name can be written there. */
function lastIndex(rows: TrendRow[], key: string): number {
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    if (typeof rows[i][key] === "number") return i;
  }
  return -1;
}

export function TrendChart({ rows, series, yLabel, ariaLabel, zeroLine, decimals = 2 }: Props) {
  const many = series.length > 1;
  return (
    <figure className="rounded-lg border border-line bg-surface p-3 sm:p-4">
      <div role="img" aria-label={ariaLabel} className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={rows} margin={{ top: 24, right: 16, bottom: 8, left: 0 }}>
            <CartesianGrid stroke={CHART_INK.grid} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 12, fill: CHART_INK.text }}
              stroke={CHART_INK.axis}
              interval="preserveStartEnd"
              minTickGap={28}
            />
            <YAxis
              tick={{ fontSize: 12, fill: CHART_INK.text }}
              stroke={CHART_INK.axis}
              width={44}
              label={{
                value: yLabel,
                angle: -90,
                position: "insideLeft",
                style: { fontSize: 12, fill: CHART_INK.text, textAnchor: "middle" },
              }}
            />
            <Tooltip
              formatter={(value: unknown, name: unknown) => [
                typeof value === "number" ? formatNumber(value, decimals) : "n/a",
                String(name),
              ]}
              contentStyle={{ borderRadius: 5, border: `1px solid ${CHART_INK.axis}` }}
            />
            {many ? <Legend verticalAlign="bottom" height={28} /> : null}
            {zeroLine ? (
              <ReferenceLine
                y={0}
                stroke={CHART_INK.text}
                strokeDasharray="4 4"
                label={{ value: zeroLine.label, position: "insideTopRight", fontSize: 12, fill: CHART_INK.text }}
              />
            ) : null}
            {series.map((s) => {
              const end = lastIndex(rows, s.key);
              return (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.name}
                  stroke={s.color}
                  strokeWidth={2}
                  strokeDasharray={s.dash}
                  connectNulls
                  isAnimationActive={false}
                  dot={{ r: 4, fill: s.color, stroke: CHART_INK.surface, strokeWidth: 2 }}
                  activeDot={{ r: 6, stroke: CHART_INK.surface, strokeWidth: 2 }}
                  label={
                    many
                      ? (props: { x?: number; y?: number; index?: number }) =>
                          props.index === end && props.x !== undefined && props.y !== undefined ? (
                            <text
                              key={`${s.key}-label`}
                              x={props.x}
                              y={props.y - 12}
                              textAnchor="end"
                              fontSize={12}
                              fill={CHART_INK.text}
                            >
                              {s.name}
                            </text>
                          ) : (
                            <g key={`${s.key}-${props.index}`} />
                          )
                      : undefined
                  }
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-bold text-primary">View chart data as a table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[20rem] text-left">
            <caption className="sr-only">{ariaLabel}</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2 pr-4 font-bold">Date</th>
                {series.map((s) => (
                  <th key={s.key} scope="col" className="py-2 pr-4 font-bold">{s.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={`${row.label}-${i}`} className="border-b border-line last:border-0">
                  <th scope="row" className="py-2 pr-4 font-normal">{row.label}</th>
                  {series.map((s) => {
                    const value = row[s.key];
                    return (
                      <td key={s.key} className="py-2 pr-4">
                        {typeof value === "number" ? formatNumber(value, decimals) : "n/a"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
