import assert from "node:assert/strict";
import { test } from "node:test";

import { NO_FILTERS, buildQuery, dateRangeError, pageRange } from "./public-query.ts";

test("buildQuery drops blanks and trims", () => {
  assert.equal(buildQuery(NO_FILTERS), "");
  assert.equal(
    buildQuery({ ...NO_FILTERS, state: "Kerala", district: "  Kochi " }, { limit: 25, offset: 50 }),
    "state=Kerala&district=Kochi&limit=25&offset=50",
  );
});

test("buildQuery encodes special characters", () => {
  assert.equal(
    buildQuery({ ...NO_FILTERS, district: "A&B C" }),
    "district=A%26B+C",
  );
});

test("dateRangeError only fires for a reversed range", () => {
  assert.equal(dateRangeError({ ...NO_FILTERS, date_from: "2026-01-02", date_to: "2026-01-01" }), "The start date is after the end date.");
  assert.equal(dateRangeError({ ...NO_FILTERS, date_from: "2026-01-01", date_to: "2026-01-01" }), null);
  assert.equal(dateRangeError({ ...NO_FILTERS, date_from: "2026-01-01" }), null);
});

test("pageRange text", () => {
  assert.equal(pageRange(0, 25, 60), "Showing 1 to 25 of 60");
  assert.equal(pageRange(50, 10, 60), "Showing 51 to 60 of 60");
  assert.equal(pageRange(0, 0, 0), "No samples");
});
