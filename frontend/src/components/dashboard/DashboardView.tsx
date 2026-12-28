"use client";

import Link from "next/link";
import { useState } from "react";

import { TrendChart } from "@/components/charts/TrendChart";
import { DeleteAccount } from "@/components/dashboard/DeleteAccount";
import { Alert } from "@/components/ui/Alert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { SERIES } from "@/design/chart";
import { apiFetch, ApiError } from "@/lib/api";
import { trendRows } from "@/lib/chart-data";
import { formatDate, formatNumber } from "@/lib/format";
import { SOURCE_LABELS } from "@/lib/labels";
import type { OwnerSample, Paged } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useRequireAuth } from "@/lib/use-require-auth";

const PAGE_LIMIT = 200;

export function DashboardView() {
  const status = useRequireAuth();
  const list = useApi<Paged<OwnerSample>>(
    status === "authed" ? `/api/samples/mine?limit=${PAGE_LIMIT}` : null,
  );
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (status !== "authed" || (list.loading && !list.data)) {
    return <p className="text-muted">Loading your samples.</p>;
  }
  if (list.error || !list.data) {
    return <Alert tone="error">{list.error ?? "Could not load your samples."}</Alert>;
  }

  const { items, total } = list.data;
  const rows = trendRows(items);

  async function remove(id: string) {
    setDeleting(id);
    setActionError(null);
    try {
      await apiFetch(`/api/samples/${id}`, { method: "DELETE" });
      setConfirming(null);
      list.reload();
    } catch (error) {
      setActionError(error instanceof ApiError ? error.message : "Something went wrong. Try again.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-lg">
          {total === 0
            ? "You have not saved any samples yet."
            : `You have saved ${total} ${total === 1 ? "sample" : "samples"}.`}
        </p>
        <Link href="/add-sample" className={buttonClasses({ variant: "accent" })}>
          Add a sample
        </Link>
      </div>

      {total === 0 ? (
        <Alert tone="info" title="Start with a test result">
          Run the{" "}
          <Link href="/analyzer" className="font-bold text-primary underline underline-offset-2">
            analyzer
          </Link>{" "}
          and choose Save this sample, or add one directly. Trends appear here once you have two or
          more samples.
        </Alert>
      ) : null}

      {total > PAGE_LIMIT ? (
        <Alert tone="info">Showing your newest {PAGE_LIMIT} samples.</Alert>
      ) : null}

      {rows.length >= 2 ? (
        <section aria-labelledby="trends-heading" className="space-y-6">
          <h2 id="trends-heading" className="text-2xl font-bold tracking-tight">
            Trends
          </h2>
          <div>
            <h3 className="mb-2 font-bold">Langelier index over time</h3>
            <TrendChart
              rows={rows}
              yLabel="Langelier index"
              ariaLabel="Line chart of the Langelier index at tap, geyser and kettle temperatures for each saved sample"
              zeroLine={{ label: "0 is balanced" }}
              series={[
                { key: "tap", name: "Tap (25 °C)", color: SERIES.blue },
                { key: "geyser", name: "Geyser (60 °C)", color: SERIES.orange, dash: "6 3" },
                { key: "kettle", name: "Kettle (100 °C)", color: SERIES.aqua, dash: "2 3" },
              ]}
            />
            <p className="mt-2 text-sm text-muted">Above zero the water tends to leave scale. Below zero it tends to corrode metal.</p>
          </div>
          <div>
            <h3 className="mb-2 font-bold">TDS over time</h3>
            <TrendChart
              rows={rows}
              yLabel="TDS (mg/L)"
              decimals={0}
              ariaLabel="Line chart of total dissolved solids for each saved sample"
              series={[{ key: "tds", name: "TDS", color: SERIES.blue }]}
            />
          </div>
        </section>
      ) : null}

      {total > 0 ? (
        <section aria-labelledby="samples-heading">
          <h2 id="samples-heading" className="text-2xl font-bold tracking-tight">
            Your samples
          </h2>
          {actionError ? (
            <div className="mt-3">
              <Alert tone="error">{actionError}</Alert>
            </div>
          ) : null}
          <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="w-full min-w-[34rem] text-left">
              <caption className="sr-only">Your saved water samples, newest first</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="px-4 py-3 font-bold">Date</th>
                  <th scope="col" className="px-4 py-3 font-bold">Place</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold md:table-cell">Source</th>
                  <th scope="col" className="px-4 py-3 font-bold">TDS</th>
                  <th scope="col" className="hidden px-4 py-3 font-bold md:table-cell">Kettle LSI</th>
                  <th scope="col" className="px-4 py-3 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((sample) => (
                  <tr key={sample.id} className="border-b border-line align-top last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(sample.sampled_on)}</td>
                    <td className="px-4 py-3">
                      {sample.district}, {sample.state}
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">{SOURCE_LABELS[sample.source_type]}</td>
                    <td className="px-4 py-3">{formatNumber(sample.tds, 1)}</td>
                    <td className="hidden px-4 py-3 md:table-cell">{formatNumber(sample.lsi?.kettle)}</td>
                    <td className="px-4 py-3">
                      {confirming === sample.id ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold">Delete this sample?</span>
                          <Button variant="danger" loading={deleting === sample.id} onClick={() => void remove(sample.id)}>
                            Yes, delete
                          </Button>
                          <Button variant="ghost" onClick={() => setConfirming(null)}>
                            Keep it
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          <Link href={`/samples/${sample.id}`} className={buttonClasses({ variant: "ghost" })}>
                            View
                          </Link>
                          <Link href={`/samples/${sample.id}/edit`} className={buttonClasses({ variant: "ghost" })}>
                            Edit
                          </Link>
                          <Button variant="ghost" onClick={() => setConfirming(sample.id)}>
                            Delete
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="account-heading">
        <h2 id="account-heading" className="mb-4 text-2xl font-bold tracking-tight">
          Account
        </h2>
        <DeleteAccount />
      </section>
    </div>
  );
}
