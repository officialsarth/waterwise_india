// Pure rule checks. They take their limits as arguments so Node tests can feed them the shared
// JSON without a bundler. The messages match the ones the FastAPI backend returns.

export type UsernameRules = { min_length: number; max_length: number; pattern: string };
export type PasswordRules = { min_length: number; max_length: number };
export type ReadingRule = { min: number; max: number };

export function usernameError(rules: UsernameRules, value: string): string | null {
  if (value.length < rules.min_length || value.length > rules.max_length) {
    return `Use ${rules.min_length} to ${rules.max_length} characters.`;
  }
  if (!new RegExp(rules.pattern).test(value)) {
    return "Use only letters, numbers and underscores.";
  }
  return null;
}

export function passwordError(rules: PasswordRules, value: string): string | null {
  if (value.length < rules.min_length) return `Must be at least ${rules.min_length} characters.`;
  if (value.length > rules.max_length) return `Must be at most ${rules.max_length} characters.`;
  return null;
}

export type Parsed = { value: number | null; error: string | null };

const NUMBER_RE = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

/** Parses a number typed into a form. Blank is allowed only when `optional` is true. */
export function parseReading(rule: ReadingRule, raw: string, optional = false): Parsed {
  const text = raw.trim().replace(/,/g, "");
  if (text === "") {
    return optional
      ? { value: null, error: null }
      : { value: null, error: "This field is required." };
  }
  if (!NUMBER_RE.test(text)) return { value: null, error: "Enter a number." };
  const value = Number(text);
  if (!Number.isFinite(value)) return { value: null, error: "Enter a finite number." };
  if (value < rule.min) return { value: null, error: `Must be at least ${rule.min}.` };
  if (value > rule.max) return { value: null, error: `Must be at most ${rule.max}.` };
  return { value, error: null };
}

export const CALCIUM_ABOVE_TOTAL = "Calcium hardness cannot be higher than total hardness.";

export function calciumError(calcium: number | null, total: number | null): string | null {
  if (calcium !== null && total !== null && calcium > total) return CALCIUM_ABOVE_TOTAL;
  return null;
}

export const EARLIEST_SAMPLE_DATE = "2000-01-01";

/** Checks a YYYY-MM-DD string. `today` is also a YYYY-MM-DD string, so no clock is read here. */
export function sampleDateError(value: string, today: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "Enter a valid date as YYYY-MM-DD.";
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    return "Enter a valid date as YYYY-MM-DD.";
  }
  if (value > today) return "The sample date cannot be in the future.";
  if (value < EARLIEST_SAMPLE_DATE) return "The sample date is too far in the past.";
  return null;
}

/** Rounds a coordinate to 2 decimals, which is roughly 1 km. */
export function roundCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}
