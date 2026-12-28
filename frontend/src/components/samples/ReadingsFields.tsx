"use client";

import { TextField } from "@/components/ui/TextField";
import { READING_FIELDS, type ReadingKey } from "@/lib/labels";

type Props = {
  register: (name: ReadingKey) => Record<string, unknown>;
  errors: Partial<Record<ReadingKey, { message?: string } | undefined>>;
};

/** The seven water test inputs, shared by the analyzer and the sample form. */
export function ReadingsFields({ register, errors }: Props) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {READING_FIELDS.map((field) => (
        <TextField
          key={field.key}
          id={`reading-${field.key}`}
          label={`${field.label} (${field.unit})`}
          hint={field.help}
          optional={field.optional}
          inputMode="decimal"
          autoComplete="off"
          error={errors[field.key]?.message}
          {...register(field.key)}
        />
      ))}
    </div>
  );
}
