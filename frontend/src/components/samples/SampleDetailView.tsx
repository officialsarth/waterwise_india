"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { AnalysisView } from "@/components/results/AnalysisView";
import { Alert } from "@/components/ui/Alert";
import { buttonClasses } from "@/components/ui/Button";
import { useAuth } from "@/context/auth";
import { formatDate, formatNumber } from "@/lib/format";
import { READING_FIELDS, SOURCE_LABELS } from "@/lib/labels";
import type { SampleDetailResponse } from "@/lib/types";
import { useApi } from "@/lib/use-api";

export function SampleDetailView() {
  const params = useParams<{ id: string }>();
  const { username } = useAuth();
  const detail = useApi<SampleDetailResponse>(`/api/public/samples/${params.id}`);

  if (detail.loading) return <p className="text-muted">Loading the sample.</p>;
  if (detail.status === 404) {
    return (
      <Alert tone="info" title="Sample not found">
        It may have been deleted by the person who saved it.{" "}
        <Link href="/public-data" className="font-bold text-primary underline underline-offset-2">
          Browse public samples
        </Link>
      </Alert>
    );
  }
  if (detail.error || !detail.data) {
    return <Alert tone="error">{detail.error ?? "Could not load the sample."}</Alert>;
  }

  const { sample, analysis, guidelines } = detail.data;
  const mine = username !== null && username.toLowerCase() === sample.username.toLowerCase();

  return (
    <div>
      <header className="max-w-prose">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Water sample from {sample.district}, {sample.state}
        </h1>
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted">Date</dt>
          <dd>{formatDate(sample.sampled_on)}</dd>
          <dt className="text-muted">Source</dt>
          <dd>{SOURCE_LABELS[sample.source_type]}</dd>
          <dt className="text-muted">Shared by</dt>
          <dd>{sample.username}</dd>
        </dl>
        {mine ? (
          <p className="mt-4">
            <Link href={`/samples/${sample.id}/edit`} className={buttonClasses({ variant: "secondary" })}>
              Edit this sample
            </Link>
          </p>
        ) : null}
      </header>

      <section className="mt-10">
        <h2 className="text-2xl font-bold tracking-tight">Test values</h2>
        <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[22rem] text-left">
            <caption className="sr-only">Water test values for this sample</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-4 py-3 font-bold">Parameter</th>
                <th scope="col" className="px-4 py-3 font-bold">Value</th>
                <th scope="col" className="px-4 py-3 font-bold">Unit</th>
              </tr>
            </thead>
            <tbody>
              {READING_FIELDS.map((field) => {
                const value = sample[field.key];
                return (
                  <tr key={field.key} className="border-b border-line last:border-0">
                    <th scope="row" className="px-4 py-3 font-bold">{field.label}</th>
                    <td className="px-4 py-3">
                      {value === null ? "Not measured" : formatNumber(value, 3)}
                    </td>
                    <td className="px-4 py-3 text-muted">{field.unit}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {analysis ? (
        <AnalysisView analysis={analysis} guidelines={guidelines} />
      ) : (
        <p className="mt-8 text-muted">No analysis is stored for this sample.</p>
      )}
    </div>
  );
}
