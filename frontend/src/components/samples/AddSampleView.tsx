"use client";

import { SampleForm } from "@/components/samples/SampleForm";
import { useRequireAuth } from "@/lib/use-require-auth";

export function AddSampleView() {
  const status = useRequireAuth();
  if (status !== "authed") return <p className="text-muted">Checking your sign in.</p>;
  return <SampleForm mode="create" />;
}
