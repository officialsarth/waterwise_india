export type PublicFilters = {
  state: string;
  district: string;
  source_type: string;
  date_from: string;
  date_to: string;
};

export const NO_FILTERS: PublicFilters = {
  state: "",
  district: "",
  source_type: "",
  date_from: "",
  date_to: "",
};

/** Query string for the public API. Blank filters are left out. */
export function buildQuery(
  filters: PublicFilters,
  extra: Record<string, string | number> = {},
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    const text = value.trim();
    if (text !== "") params.set(key, text);
  }
  for (const [key, value] of Object.entries(extra)) params.set(key, String(value));
  return params.toString();
}

export function dateRangeError(filters: PublicFilters): string | null {
  const { date_from: from, date_to: to } = filters;
  return from && to && from > to ? "The start date is after the end date." : null;
}

export function pageRange(offset: number, count: number, total: number): string {
  if (total === 0 || count === 0) return "No samples";
  return `Showing ${offset + 1} to ${offset + count} of ${total}`;
}
