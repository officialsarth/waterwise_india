export type SourceType = "tap" | "borewell" | "filtered" | "tanker" | "river" | "other";

export type PublicSample = {
  id: string;
  username: string;
  ph: number;
  tds: number;
  total_hardness: number;
  calcium_hardness: number | null;
  iron: number;
  chloride: number;
  alkalinity: number;
  state: string;
  district: string;
  source_type: SourceType;
  sampled_on: string;
  created_at: string | null;
};

export type LsiSummary = { tap: number | null; geyser: number | null; kettle: number | null };

export type OwnerSample = PublicSample & {
  lsi: LsiSummary | null;
  calcium_assumed: boolean | null;
};

export type Paged<T> = { items: T[]; total: number; limit: number; offset: number };

export type GuidelineStatus =
  | "within_acceptable"
  | "within_permissible"
  | "above_permissible"
  | "below_range";

export type GuidelineItem = {
  parameter: string;
  value: number;
  unit: string;
  status: GuidelineStatus;
  status_label: string;
  acceptable: string;
  permissible: string | null;
  acceptable_min: number | null;
  acceptable_max: number | null;
  permissible_max: number | null;
  standard: string;
  clause: string | null;
  source_name: string;
  source_url: string | null;
  verified: boolean;
};

export type IndexRow = {
  temp_c: number;
  phs: number | null;
  lsi: number | null;
  lsi_class?: string;
  ryznar: number | null;
  ryznar_class?: string;
};

export type DescaleResult = {
  appliance: string;
  temp_c: number;
  lsi: number | null;
  low: number | null;
  high: number | null;
  unit: string;
  summary: string;
  assumptions: string[];
  formula: string;
};

export type TreatmentResult = {
  recommendation: "ro" | "ion_exchange" | "both" | "neither";
  pretreatment_required: boolean;
  steps: string[];
  warnings: string[];
  sodium_added_mg_l: number;
  reasons: string[];
  assumptions: string[];
  formula: string;
};

export type AnalysisResult = {
  engine_version: string;
  calcium_assumed: boolean;
  calcium_hardness_used: number;
  indices: { tap: IndexRow; geyser: IndexRow; kettle: IndexRow };
  index_formulas: string[];
  chloride_corrosion: { level: "low" | "elevated" | "high"; chloride_mg_l: number; message: string; rule: string };
  descaling: { kettle: DescaleResult; geyser: DescaleResult };
  detergent: {
    hardness_class: string;
    multiplier: number;
    advice: string;
    assumptions: string[];
    formula: string;
  };
  treatment: TreatmentResult;
  assumptions: string[];
  warnings: string[];
};

export type AnalyzeResponse = { analysis: AnalysisResult; guidelines: GuidelineItem[] };

export type SampleDetailResponse = {
  sample: PublicSample;
  analysis: AnalysisResult | null;
  guidelines: GuidelineItem[];
};

export type ParamStats = { n: number; mean: number; median: number; min: number; max: number } | null;

export type Summary = {
  total: number;
  used: number;
  truncated: boolean;
  parameters: Record<string, ParamStats>;
  by_source_type: Record<string, number>;
  by_month: { month: string; n: number; mean_tds: number }[];
};

export type FilterOptions = {
  states: { state: string; count: number }[];
  districts: { state: string; district: string; count: number }[];
};
