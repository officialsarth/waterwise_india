import assert from "node:assert/strict";
import { test } from "node:test";

import { trendRows } from "./chart-data.ts";
import type { OwnerSample } from "./types.ts";

function sample(over: Partial<OwnerSample>): OwnerSample {
  return {
    id: "x",
    username: "asha",
    ph: 7,
    tds: 300,
    total_hardness: 100,
    calcium_hardness: null,
    iron: 0.1,
    chloride: 10,
    alkalinity: 100,
    state: "Goa",
    district: "North Goa",
    source_type: "tap",
    sampled_on: "2026-01-01",
    created_at: "2026-01-01T00:00:00Z",
    lsi: { tap: -0.2, geyser: 0.3, kettle: 1.0 },
    calcium_assumed: false,
    ...over,
  };
}

test("trendRows sorts oldest first and keeps real values", () => {
  const rows = trendRows([
    sample({ sampled_on: "2026-03-05", tds: 330 }),
    sample({ sampled_on: "2026-01-10", tds: 310 }),
    sample({ sampled_on: "2026-02-20", tds: 320, lsi: null }),
  ]);
  assert.deepEqual(rows.map((r) => r.label), ["10 Jan 2026", "20 Feb 2026", "5 Mar 2026"]);
  assert.deepEqual(rows.map((r) => r.tds), [310, 320, 330]);
  assert.equal(rows[1].tap, null);
  assert.equal(rows[0].kettle, 1.0);
});

test("same-day samples keep creation order and input is not mutated", () => {
  const input = [
    sample({ id: "b", created_at: "2026-01-01T12:00:00Z", tds: 2 }),
    sample({ id: "a", created_at: "2026-01-01T08:00:00Z", tds: 1 }),
  ];
  const rows = trendRows(input);
  assert.deepEqual(rows.map((r) => r.tds), [1, 2]);
  assert.equal(input[0].id, "b");
});
