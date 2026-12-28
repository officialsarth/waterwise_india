"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { CountBars } from "@/components/charts/CountBars";
import { TrendChart } from "@/components/charts/TrendChart";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Fields";
import { TextField } from "@/components/ui/TextField";
import { SERIES } from "@/design/chart";
import { formatDate, formatMonth, formatNumber } from "@/lib/format";
import { PARAMETER_NAMES, READING_FIELDS, SOURCE_LABELS, SOURCE_OPTIONS } from "@/lib/labels";
import {
  NO_FILTERS,
  buildQuery,
  dateRangeError,
  pageRange,
  type PublicFilters,
} from "@/lib/public-query";
import type { FilterOptions, PublicSample, Paged, Summary } from "@/lib/types";
import { useApi, useDebounced } from "@/lib/use-api";

const PAGE_SIZE = 25;
const UNITS: Record<string, string> = Object.fromEntries(READING_FIELDS.map((f) => [f.key, f.unit]));

export function PublicDataView() {
  const [filters, setFilters] = useState<PublicFilters>(NO_FILTERS);
  const [offset, setOffset] = useState(0);
  const district = useDebounced(filters.district, 300);
  const applied: PublicFilters = { ...filters, district };
  const rangeError = dateRangeError(applied);
  const filterQuery = buildQuery(applied);

  useEffect(() => {
    setOffset(0);
  }, [filterQuery]);

  const options = useApi<FilterOptions>("/api/public/filters");
  const samples = useApi<Paged<PublicSample>>(
    rangeError ? null : `/api/public/samples?${buildQuery(applied, { limit: PAGE_SIZE, offset })}`,
  );
  const summary = useApi<Summary>(rangeError ? null : `/api/public/summary?${filterQuery}`);

  const set = (key: keyof PublicFilters) => (value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));

  const districtNames = (options.data?.districts ?? [])
    .filter((d) => filters.state === "" || d.state === filters.state)
    .map((d) => d.district);
  const anyFilter = Object.values(filters).some((v) => v !== "");

  const stats = summary.data;
  const monthRows = (stats?.by_month ?? []).map((m) => ({
    label: formatMonth(m.month),
    tds: m.mean_tds,
  }));
  const sourceRows = Object.entries(stats?.by_source_type ?? {}).map(([key, value]) => ({
    label: SOURCE_LABELS[key as keyof typeof SOURCE_LABELS] ?? key,
    value,
  }));

  return (
    <div className="space-y-10">
      <Alert tone="info" title="User submitted data">
        Anyone with an account can add samples, and the values are not checked. Use this to see what
        others report in your area, not as official monitoring data.
      </Alert>

      <form
        onSubmit={(event) => event.preventDefault()}
        aria-label="Filter samples"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <SelectField
          id="f-state"
          label="State"
          placeholder="All states"
          value={filters.state}
          onChange={(event) => set("state")(event.target.value)}
          options={(options.data?.states ?? []).map((s) => ({
            value: s.state,
            label: `${s.state} (${s.count})`,
          }))}
        />
        <div>
          <TextField
            id="f-district"
            label="District"
            list="f-district-list"
            autoComplete="off"
            value={filters.district}
            onChange={(event) => set("district")(event.target.value)}
          />
          <datalist id="f-district-list">
            {districtNames.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
        <SelectField
          id="f-source"
          label="Water source"
          placeholder="All sources"
          value={filters.source_type}
          onChange={(event) => set("source_type")(event.target.value)}
          options={SOURCE_OPTIONS}
        />
        <TextField
          id="f-from"
          label="From date"
          type="date"
          value={filters.date_from}
          onChange={(event) => set("date_from")(event.target.value)}
        />
        <TextField
          id="f-to"
          label="To date"
          type="date"
          value={filters.date_to}
          onChange={(event) => set("date_to")(event.target.value)}
          error={rangeError ?? undefined}
        />
        {anyFilter ? (
          <div className="sm:col-span-2 lg:col-span-5">
            <Button variant="secondary" onClick={() => setFilters(NO_FILTERS)}>
              Clear filters
            </Button>
          </div>
        ) : null}
      </form>

      {samples.error ? <Alert tone="error">{samples.error}</Alert> : null}

      {samples.data && samples.data.total === 0 ? (
        <Alert tone="info" title="No samples match">
          {anyFilter
            ? "Clear a filter to see more. "
            : "Nobody has added a sample yet. "}
          <Link href="/add-sample" className="font-bold text-primary underline underline-offset-2">
            Add a sample
          </Link>
        </Alert>
      ) : null}

      {stats && stats.total > 0 ? (
        <section aria-labelledby="summary-heading" className="space-y-6">
          <h2 id="summary-heading" className="text-2xl font-bold tracking-tight">
            Summary of {stats.total} {stats.total === 1 ? "sample" : "samples"}
          </h2>
          {stats.truncated ? (
            <Alert tone="info">
              Statistics use the newest {stats.used} of {stats.total} matching samples.
            </Alert>
          ) : null}
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[34rem] text-left">
              <caption className="sr-only">Statistics for the matching samples</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-4 py-3 font-bold">Parameter</th>
                  <th scope="col" className="px-4 py-3 font-bold">Median</th>
                  <th scope="col" className="px-4 py-3 font-bold">Mean</th>
                  <th scope="col" className="px-4 py-3 font-bold">Lowest</th>
                  <th scope="col" className="px-4 py-3 font-bold">Highest</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(stats.parameters).map(([key, value]) =>
                  value ? (
                    <tr key={key} className="border-b border-line last:border-0">
                      <th scope="row" className="px-4 py-3 font-bold">
                        {PARAMETER_NAMES[key] ?? key}
                        <span className="block text-sm font-normal text-muted">{UNITS[key]}</span>
                      </th>
                      <td className="px-4 py-3">{formatNumber(value.median, 2)}</td>
                      <td className="px-4 py-3">{formatNumber(value.mean, 2)}</td>
                      <td className="px-4 py-3">{formatNumber(value.min, 2)}</td>
                      <td className="px-4 py-3">{formatNumber(value.max, 2)}</td>
                    </tr>
                  ) : null,
                )}
              </tbody>
            </table>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {monthRows.length >= 2 ? (
              <div>
                <h3 className="mb-2 font-bold">Average TDS by month</h3>
                <TrendChart
                  rows={monthRows}
                  yLabel="TDS (mg/L)"
                  decimals={0}
                  ariaLabel="Line chart of average total dissolved solids by month of sampling"
                  series={[{ key: "tds", name: "Average TDS", color: SERIES.blue }]}
                />
              </div>
            ) : null}
            {sourceRows.length >= 1 ? (
              <div>
                <h3 className="mb-2 font-bold">Samples by water source</h3>
                <CountBars
                  rows={sourceRows}
                  valueName="Samples"
                  ariaLabel="Bar chart of the number of samples for each water source"
                />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {samples.data && samples.data.items.length > 0 ? (
        <section aria-labelledby="table-heading">
          <h2 id="table-heading" className="text-2xl font-bold tracking-tight">
            Samples
          </h2>
          <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[22rem] text-left">
              <caption className="sr-only">Public water samples, newest first</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-4 py-3 font-bold">Date</th>
                  <th scope="col" className="px-4 py-3 font-bold">Place</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold md:table-cell">Source</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold lg:table-cell">pH</th>
                  <th scope="col" className="px-4 py-3 font-bold">TDS</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold lg:table-cell">Hardness</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold xl:table-cell">Iron</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold xl:table-cell">Chloride</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold xl:table-cell">Alkalinity</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold md:table-cell">Shared by</th>
                  <th scope="col" className="px-4 py-3 font-bold"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody>
                {samples.data.items.map((s) => (
                  <tr key={s.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(s.sampled_on)}</td>
                    <td className="px-4 py-3">{s.district}, {s.state}</td>
                    <td className="hidden px-4 py-3 md:table-cell">{SOURCE_LABELS[s.source_type]}</td>
                    <td className="hidden px-4 py-3 lg:table-cell">{formatNumber(s.ph)}</td>
                    <td className="px-4 py-3">{formatNumber(s.tds, 1)}</td>
                    <td className="hidden px-4 py-3 lg:table-cell">{formatNumber(s.total_hardness, 1)}</td>
                    <td className="hidden px-4 py-3 xl:table-cell">{formatNumber(s.iron, 3)}</td>
                    <td className="hidden px-4 py-3 xl:table-cell">{formatNumber(s.chloride, 1)}</td>
                    <td className="hidden px-4 py-3 xl:table-cell">{formatNumber(s.alkalinity, 1)}</td>
                    <td className="hidden px-4 py-3 md:table-cell">{s.username}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/samples/${s.id}`}
                        className="font-bold text-primary underline underline-offset-2"
                        aria-label={`Details for the sample from ${s.district} on ${formatDate(s.sampled_on)}`}
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav aria-label="Pages of samples" className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              {pageRange(samples.data.offset, samples.data.items.length, samples.data.total)}
            </p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={offset + PAGE_SIZE >= samples.data.total}
                onClick={() => setOffset(offset + PAGE_SIZE)}
              >
                Next
              </Button>
            </div>
          </nav>
        </section>
      ) : null}

      {samples.loading && !samples.data ? <p className="text-muted">Loading samples.</p> : null}
    </div>
  );
}
