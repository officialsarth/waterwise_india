import type { SourceType } from "./types";

export const READING_KEYS = [
  "ph",
  "tds",
  "total_hardness",
  "calcium_hardness",
  "iron",
  "chloride",
  "alkalinity",
] as const;

export type ReadingKey = (typeof READING_KEYS)[number];

export const READING_FIELDS: {
  key: ReadingKey;
  label: string;
  unit: string;
  help: string;
  optional?: boolean;
}[] = [
  {
    key: "ph",
    label: "pH",
    unit: "pH units",
    help: "Acidity scale from 0 to 14, where 7 is neutral. Drinking water is usually between 6.5 and 8.5.",
  },
  {
    key: "tds",
    label: "Total dissolved solids (TDS)",
    unit: "mg/L",
    help: "Reading from a TDS meter, or the TDS line on a lab report.",
  },
  {
    key: "total_hardness",
    label: "Total hardness",
    unit: "mg/L as CaCO3",
    help: "Mostly calcium and magnesium. Test kits and lab reports often abbreviate it as TH.",
  },
  {
    key: "calcium_hardness",
    label: "Calcium hardness",
    unit: "mg/L as CaCO3",
    help: "If you leave this blank, 70 percent of total hardness is assumed and the result says so.",
    optional: true,
  },
  {
    key: "iron",
    label: "Iron",
    unit: "mg/L",
    help: "Usually a small number, such as 0.05 or 1.2.",
  },
  {
    key: "chloride",
    label: "Chloride",
    unit: "mg/L",
    help: "High chloride tastes salty and speeds up corrosion of metal.",
  },
  {
    key: "alkalinity",
    label: "Total alkalinity",
    unit: "mg/L as CaCO3",
    help: "The water's ability to resist a change in pH. It is not the same as pH.",
  },
];

export const PARAMETER_NAMES: Record<string, string> = {
  ph: "pH",
  tds: "TDS",
  total_hardness: "Total hardness",
  calcium_hardness: "Calcium hardness",
  iron: "Iron",
  chloride: "Chloride",
  alkalinity: "Total alkalinity",
};

export const SOURCE_LABELS: Record<SourceType, string> = {
  tap: "Tap water",
  borewell: "Borewell or well",
  filtered: "Filtered water",
  tanker: "Tanker",
  river: "River or surface water",
  other: "Other",
};

export const SOURCE_OPTIONS = (Object.keys(SOURCE_LABELS) as SourceType[]).map((value) => ({
  value,
  label: SOURCE_LABELS[value],
}));

export const TREATMENT_LABELS: Record<string, string> = {
  ro: "RO",
  ion_exchange: "Ion exchange softener",
  both: "Softener first, then RO",
  neither: "Neither RO nor a softener",
};

export const PLACE_LABELS = {
  tap: "Tap (25 °C)",
  geyser: "Geyser (60 °C)",
  kettle: "Kettle (100 °C)",
} as const;
