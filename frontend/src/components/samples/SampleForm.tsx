"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LocateFixed, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Checkbox, SelectField } from "@/components/ui/Fields";
import { TextField } from "@/components/ui/TextField";
import { ApiError, apiFetch } from "@/lib/api";
import { applyApiError } from "@/lib/form-errors";
import { todayLocal } from "@/lib/format";
import { READING_KEYS, SOURCE_OPTIONS, type ReadingKey } from "@/lib/labels";
import {
  sampleFormSchema,
  type SampleFormInput,
  type SampleFormOutput,
} from "@/lib/sample-schema";
import { STATES } from "@/lib/states";
import type { FilterOptions, OwnerSample } from "@/lib/types";
import { roundCoordinate } from "@/lib/validation";
import { useApi } from "@/lib/use-api";
import { ReadingsFields } from "./ReadingsFields";

type Initial = Partial<
  Record<
    ReadingKey | "state" | "district" | "source_type" | "sampled_on",
    string
  >
>;

type Props =
  | { mode: "create" }
  | { mode: "edit"; sampleId: string; initial: Initial };

function fromQuery(params: { get(name: string): string | null }): Initial {
  const out: Initial = {};
  for (const key of READING_KEYS) {
    const value = params.get(key);
    if (value !== null) out[key] = value.slice(0, 20);
  }
  return out;
}

export function SampleForm(props: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const initial: Initial =
    props.mode === "edit" ? props.initial : fromQuery(params);
  const [formError, setFormError] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(
    null,
  );
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoMessage, setGeoMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SampleFormInput, unknown, SampleFormOutput>({
    resolver: zodResolver(sampleFormSchema) as Resolver<
      SampleFormInput,
      unknown,
      SampleFormOutput
    >,
    defaultValues: {
      ph: initial.ph ?? "",
      tds: initial.tds ?? "",
      total_hardness: initial.total_hardness ?? "",
      calcium_hardness: initial.calcium_hardness ?? "",
      iron: initial.iron ?? "",
      chloride: initial.chloride ?? "",
      alkalinity: initial.alkalinity ?? "",
      state: initial.state ?? "",
      district: initial.district ?? "",
      source_type: initial.source_type ?? "",
      sampled_on: initial.sampled_on ?? todayLocal(),
      public_notice_accepted: false,
    },
  });

  const state = watch("state");
  const filters = useApi<FilterOptions>("/api/public/filters");
  const districtSuggestions = (filters.data?.districts ?? [])
    .filter((d) => d.state === state)
    .map((d) => d.district);

  function captureLocation() {
    if (!("geolocation" in navigator)) {
      setGeoMessage(
        "This browser cannot share a location. You can still save the sample without it.",
      );
      return;
    }
    setGeoBusy(true);
    setGeoMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: roundCoordinate(position.coords.latitude),
          lon: roundCoordinate(position.coords.longitude),
        });
        setGeoBusy(false);
      },
      (failure) => {
        setGeoBusy(false);
        setGeoMessage(
          failure.code === failure.PERMISSION_DENIED
            ? "Location permission was denied. You can still save the sample without it."
            : "Could not get your location. You can still save the sample without it.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }

  async function onSubmit(values: SampleFormOutput) {
    setFormError(null);
    const body = {
      ...values,
      latitude: coords ? coords.lat : null,
      longitude: coords ? coords.lon : null,
    };
    try {
      const saved =
        props.mode === "edit"
          ? await apiFetch<OwnerSample>(`/api/samples/${props.sampleId}`, {
              method: "PUT",
              body,
            })
          : await apiFetch<OwnerSample>("/api/samples", {
              method: "POST",
              body,
            });
      router.push(`/samples/${saved.id}`);
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.fieldErrors.latitude || error.fieldErrors.longitude)
      ) {
        setGeoMessage(
          error.fieldErrors.latitude ?? error.fieldErrors.longitude ?? null,
        );
        setCoords(null);
        return;
      }
      applyApiError(error, setError, setFormError, [
        ...READING_KEYS,
        "state",
        "district",
        "source_type",
        "sampled_on",
        "public_notice_accepted",
      ]);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-10">
      {formError ? <Alert tone="error">{formError}</Alert> : null}
      <fieldset>
        <legend className="text-2xl font-bold tracking-tight">
          Water test values
        </legend>
        <div className="mt-4">
          <ReadingsFields
            register={(name) => register(name)}
            errors={errors}
          />
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-2xl font-bold tracking-tight">
          Where and when
        </legend>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <SelectField
            id="state"
            label="State or union territory"
            placeholder="Choose a state"
            options={STATES.map((s) => ({ value: s, label: s }))}
            error={errors.state?.message}
            {...register("state")}
          />
          <div>
            <TextField
              id="district"
              label="District"
              hint="Type the district name. Districts already used by other samples are suggested."
              list="district-suggestions"
              autoComplete="off"
              error={errors.district?.message}
              {...register("district")}
            />
            <datalist id="district-suggestions">
              {districtSuggestions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </div>
          <SelectField
            id="source_type"
            label="Water source"
            placeholder="Choose a source"
            options={SOURCE_OPTIONS}
            error={errors.source_type?.message}
            {...register("source_type")}
          />
          <TextField
            id="sampled_on"
            label="Date of the sample"
            type="date"
            max={todayLocal()}
            error={errors.sampled_on?.message}
            {...register("sampled_on")}
          />
        </div>
        <div className="mt-6 max-w-prose">
          <p className="font-bold">
            Device location{" "}
            <span className="font-normal text-muted">(optional)</span>
          </p>
          <p className="mt-1 text-sm text-muted">
            Your browser can add your coordinates, rounded to 2 decimals (about 1
            km). They are kept private and never shown. Only the district is
            public.
            {props.mode === "edit"
              ? " Coordinates are never shown, so saving changes clears any stored ones unless you add them again."
              : ""}
          </p>
          {coords ? (
            <p className="mt-3 flex flex-wrap items-center gap-3">
              <span>
                Stored privately as {coords.lat}, {coords.lon}.
              </span>
              <Button variant="ghost" onClick={() => setCoords(null)}>
                <X size={18} aria-hidden="true" /> Remove location
              </Button>
            </p>
          ) : (
            <div className="mt-3">
              <Button
                variant="secondary"
                onClick={captureLocation}
                loading={geoBusy}
              >
                <LocateFixed size={18} aria-hidden="true" /> Use my location
              </Button>
            </div>
          )}
          {geoMessage ? (
            <p className="mt-2 text-sm font-bold text-bad" role="status">
              {geoMessage}
            </p>
          ) : null}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-2xl font-bold tracking-tight">
          Make it public
        </legend>
        <div className="mt-4 max-w-prose space-y-4">
          <Alert tone="warning" title="Everyone will be able to see this sample">
            Anyone can read the water values, the state and district, the date,
            the source and your username, without signing in. Exact coordinates
            are never shown. You can delete a sample at any time from your
            dashboard. Read the{" "}
            <Link
              href="/privacy"
              className="font-bold text-primary underline underline-offset-2"
            >
              privacy policy
            </Link>
            .
          </Alert>
          <Checkbox
            id="public_notice_accepted"
            label="I understand that this sample, its district and my username will be public."
            error={errors.public_notice_accepted?.message}
            {...register("public_notice_accepted")}
          />
        </div>
      </fieldset>
      <div>
        <Button type="submit" size="lg" loading={isSubmitting}>
          {props.mode === "edit" ? "Save changes" : "Save sample"}
        </Button>
      </div>
    </form>
  );
}
