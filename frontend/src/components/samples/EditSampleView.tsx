"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { SampleForm } from "@/components/samples/SampleForm";
import { Alert } from "@/components/ui/Alert";
import { useAuth } from "@/context/auth";
import type { SampleDetailResponse } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useRequireAuth } from "@/lib/use-require-auth";

export function EditSampleView() {
  const status = useRequireAuth();
  const { username } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const detail = useApi<SampleDetailResponse>(status === "authed" ? `/api/public/samples/${id}` : null);

  if (status !== "authed" || detail.loading) return <p className="text-muted">Loading the sample.</p>;
  if (detail.error || !detail.data) {
    return <Alert tone="error">{detail.error ?? "Sample not found."}</Alert>;
  }

  const { sample } = detail.data;
  if (!username || sample.username.toLowerCase() !== username.toLowerCase()) {
    return (
      <Alert tone="error" title="This is not your sample">
        You can only edit samples you saved.{" "}
        <Link href={`/samples/${id}`} className="font-bold text-primary underline underline-offset-2">
          View the sample
        </Link>
      </Alert>
    );
  }

  return (
    <SampleForm
      mode="edit"
      sampleId={sample.id}
      initial={{
        ph: String(sample.ph),
        tds: String(sample.tds),
        total_hardness: String(sample.total_hardness),
        calcium_hardness: sample.calcium_hardness === null ? "" : String(sample.calcium_hardness),
        iron: String(sample.iron),
        chloride: String(sample.chloride),
        alkalinity: String(sample.alkalinity),
        state: sample.state,
        district: sample.district,
        source_type: sample.source_type,
        sampled_on: sample.sampled_on,
      }}
    />
  );
}
