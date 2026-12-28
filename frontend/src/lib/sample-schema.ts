import { z } from "zod";

import { limits } from "./limits";
import { SOURCE_OPTIONS, type ReadingKey } from "./labels";
import { STATES } from "./states";
import { calciumError, parseReading, sampleDateError } from "./validation";
import { todayLocal } from "./format";

const rules = limits.parameters;

function required(key: ReadingKey) {
  return z
    .string()
    .superRefine((raw, ctx) => {
      const { error } = parseReading(rules[key], raw);
      if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error });
    })
    .transform((raw) => parseReading(rules[key], raw).value as number);
}

function optionalNumber(key: ReadingKey) {
  return z
    .string()
    .superRefine((raw, ctx) => {
      const { error } = parseReading(rules[key], raw, true);
      if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error });
    })
    .transform((raw) => parseReading(rules[key], raw, true).value);
}

const readingsShape = {
  ph: required("ph"),
  tds: required("tds"),
  total_hardness: required("total_hardness"),
  calcium_hardness: optionalNumber("calcium_hardness"),
  iron: required("iron"),
  chloride: required("chloride"),
  alkalinity: required("alkalinity"),
};

type MaybeReadings = { calcium_hardness: unknown; total_hardness: unknown };

// Fields that failed their own check still hold the raw string here, so only compare numbers.
function checkCalcium(values: MaybeReadings, ctx: z.RefinementCtx) {
  const calcium = typeof values.calcium_hardness === "number" ? values.calcium_hardness : null;
  const total = typeof values.total_hardness === "number" ? values.total_hardness : null;
  const message = calciumError(calcium, total);
  if (message) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["calcium_hardness"], message });
  }
}

export const readingsSchema = z.object(readingsShape).superRefine(checkCalcium);

const sourceValues = SOURCE_OPTIONS.map((o) => o.value as string);

export const sampleFormSchema = z
  .object({
    ...readingsShape,
    state: z.string().refine((v) => STATES.includes(v), "Choose a state or union territory from the list."),
    district: z
      .string()
      .trim()
      .min(1, "Enter the district.")
      .max(96, "Must be at most 96 characters."),
    source_type: z.string().refine((v) => sourceValues.includes(v), "Choose where the water came from."),
    sampled_on: z.string().superRefine((value, ctx) => {
      const message = sampleDateError(value, todayLocal());
      if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
    }),
    public_notice_accepted: z
      .boolean()
      .refine((v) => v === true, "You must accept the public data notice to save a sample."),
  })
  .superRefine(checkCalcium);

export type ReadingsInput = z.input<typeof readingsSchema>;
export type ReadingsOutput = z.output<typeof readingsSchema>;
export type SampleFormInput = z.input<typeof sampleFormSchema>;
export type SampleFormOutput = z.output<typeof sampleFormSchema>;
