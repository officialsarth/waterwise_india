"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { CHART_INK, SERIES } from "@/design/chart";

type Row = { label: string; value: number };

export function CountBars({ rows, ariaLabel, valueName }: { rows: Row[]; ariaLabel: string; valueName: string }) {
  return (
    <figure className="rounded-lg border border-line bg-surface p-3 sm:p-4">
      <div role="img" aria-label={ariaLabel} className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 16, right: 16, bottom: 8, left: 0 }}>
            <CartesianGrid stroke={CHART_INK.grid} vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 12, fill: CHART_INK.text }} stroke={CHART_INK.axis} interval={0} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: CHART_INK.text }} stroke={CHART_INK.axis} width={36} />
            <Tooltip
              cursor={{ fill: "#F4F7F7" }}
              formatter={(value: unknown) => [String(value), valueName]}
              contentStyle={{ borderRadius: 5, border: `1px solid ${CHART_INK.axis}` }}
            />
            <Bar dataKey="value" name={valueName} fill={SERIES.blue} radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-bold text-primary">View chart data as a table</summary>
        <table className="mt-2 w-full text-left">
          <caption className="sr-only">{ariaLabel}</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pr-4 font-bold">Group</th>
              <th scope="col" className="py-2 font-bold">{valueName}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-0">
                <th scope="row" className="py-2 pr-4 font-normal">{row.label}</th>
                <td className="py-2">{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
