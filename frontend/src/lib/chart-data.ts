import { formatDate } from "./format.ts";
import type { OwnerSample } from "./types";

export type LsiRow = {
  label: string;
  tap: number | null;
  geyser: number | null;
  kettle: number | null;
  tds: number;
};

/** Samples in date order, oldest first, with their stored LSI values. Rows without an analysis
 * keep their date and TDS and show gaps for the indices. */
export function trendRows(samples: OwnerSample[]): LsiRow[] {
  return [...samples]
    .sort((a, b) =>
      a.sampled_on === b.sampled_on
        ? (a.created_at ?? "").localeCompare(b.created_at ?? "")
        : a.sampled_on.localeCompare(b.sampled_on),
    )
    .map((s) => ({
      label: formatDate(s.sampled_on),
      tap: s.lsi?.tap ?? null,
      geyser: s.lsi?.geyser ?? null,
      kettle: s.lsi?.kettle ?? null,
      tds: s.tds,
    }));
}
