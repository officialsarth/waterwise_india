"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { AnalysisView } from "@/components/results/AnalysisView";
import { ReadingsFields } from "@/components/samples/ReadingsFields";
import { Alert } from "@/components/ui/Alert";
import { Button, buttonClasses } from "@/components/ui/Button";
import { useAuth } from "@/context/auth";
import { apiFetch } from "@/lib/api";
import { applyApiError } from "@/lib/form-errors";
import { READING_KEYS } from "@/lib/labels";
import {
  readingsSchema,
  type ReadingsInput,
  type ReadingsOutput,
} from "@/lib/sample-schema";
import type { AnalyzeResponse } from "@/lib/types";

const EMPTY: ReadingsInput = {
  ph: "",
  tds: "",
  total_hardness: "",
  calcium_hardness: "",
  iron: "",
  chloride: "",
  alkalinity: "",
};

export function AnalyzerView() {
  const { status } = useAuth();
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [submitted, setSubmitted] = useState<ReadingsInput>(EMPTY);
  const [formError, setFormError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ReadingsInput, unknown, ReadingsOutput>({
    resolver: zodResolver(readingsSchema) as Resolver<
      ReadingsInput,
      unknown,
      ReadingsOutput
    >,
    defaultValues: EMPTY,
  });

  async function onSubmit(values: ReadingsOutput) {
    setFormError(null);
    try {
      const response = await apiFetch<AnalyzeResponse>("/api/analyze", {
        method: "POST",
        body: values,
      });
      const raw = getValues();
      const trimmed: ReadingsInput = { ...EMPTY };
      for (const key of READING_KEYS) trimmed[key] = raw[key].trim();
      setSubmitted(trimmed);
      setResult(response);
      // Move keyboard and screen reader focus to the result.
      setTimeout(() => headingRef.current?.focus(), 0);
    } catch (error) {
      applyApiError(error, setError, setFormError, [...READING_KEYS]);
    }
  }

  const saveQuery = new URLSearchParams(
    Object.entries(submitted as Record<string, string>).filter(
      ([, value]) => value !== "",
    ),
  ).toString();
  const savePath = `/add-sample${saveQuery ? `?${saveQuery}` : ""}`;

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {formError ? <Alert tone="error">{formError}</Alert> : null}
        <ReadingsFields
          register={(name) => register(name)}
          errors={errors}
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" variant="accent" loading={isSubmitting}>
            Analyze water
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => {
              reset(EMPTY);
              setResult(null);
              setFormError(null);
            }}
          >
            Clear
          </Button>
        </div>
      </form>
      {result ? (
        <div className="mt-12 border-t-2 border-primary pt-8">
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-3xl font-bold tracking-tight outline-none"
          >
            Your results
          </h2>
          <div className="mt-4 max-w-prose">
            {status === "authed" ? (
              <p>
                Want to keep this? Save it to your dashboard.{" "}
                <Link
                  href={savePath}
                  className={buttonClasses({
                    variant: "primary",
                    className: "mt-3",
                  })}
                >
                  Save this sample
                </Link>
              </p>
            ) : status === "anon" ? (
              <p>
                Sign in to save this sample and track it over time.{" "}
                <Link
                  href={`/sign-in?next=${encodeURIComponent(savePath)}`}
                  className="font-bold text-primary underline underline-offset-2"
                >
                  Sign in
                </Link>{" "}
                or{" "}
                <Link
                  href={`/sign-up?next=${encodeURIComponent(savePath)}`}
                  className="font-bold text-primary underline underline-offset-2"
                >
                  create an account
                </Link>
                .
              </p>
            ) : null}
          </div>
          <AnalysisView
            analysis={result.analysis}
            guidelines={result.guidelines}
          />
        </div>
      ) : null}
    </div>
  );
}
