import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { formatDate, formatMonth, formatNumber, todayLocal } from "./format.ts";
import { gaugeLayout } from "./gauge.ts";
import {
  calciumError,
  parseReading,
  roundCoordinate,
  sampleDateError,
  type ReadingRule,
} from "./validation.ts";

const limits = JSON.parse(
  readFileSync(new URL("../../../shared/limits.json", import.meta.url), "utf8"),
) as { parameters: Record<string, ReadingRule> };
const P = limits.parameters;

test("parseReading accepts numbers and blank optional values", () => {
  assert.deepEqual(parseReading(P.ph, "7.4"), { value: 7.4, error: null });
  assert.deepEqual(parseReading(P.ph, " 7 "), { value: 7, error: null });
  assert.deepEqual(parseReading(P.tds, "1,250"), { value: 1250, error: null });
  assert.deepEqual(parseReading(P.iron, ".5"), { value: 0.5, error: null });
  assert.deepEqual(parseReading(P.calcium_hardness, "", true), { value: null, error: null });
});

test("parseReading messages match the backend", () => {
  assert.equal(parseReading(P.ph, "").error, "This field is required.");
  assert.equal(parseReading(P.ph, "abc").error, "Enter a number.");
  assert.equal(parseReading(P.ph, "7.4.1").error, "Enter a number.");
  assert.equal(parseReading(P.ph, "-0.1").error, "Must be at least 0.");
  assert.equal(parseReading(P.ph, "14.5").error, "Must be at most 14.");
  assert.equal(parseReading(P.tds, "50001").error, "Must be at most 50000.");
  assert.equal(parseReading(P.iron, "51").error, "Must be at most 50.");
  assert.equal(parseReading(P.tds, "Infinity").error, "Enter a number.");
  assert.equal(parseReading(P.tds, "1e999").error, "Enter a finite number.");
});

test("every shared parameter limit is honoured at its edges", () => {
  for (const [key, rule] of Object.entries(P)) {
    assert.equal(parseReading(rule, String(rule.min)).error, null, key);
    assert.equal(parseReading(rule, String(rule.max)).error, null, key);
    assert.notEqual(parseReading(rule, String(rule.max + 1)).error, null, key);
  }
});

test("calcium may not exceed total hardness", () => {
  assert.equal(calciumError(120, 180), null);
  assert.equal(calciumError(180, 180), null);
  assert.equal(calciumError(null, 180), null);
  assert.equal(calciumError(200, 180), "Calcium hardness cannot be higher than total hardness.");
});

test("sample date rules", () => {
  assert.equal(sampleDateError("2026-11-25", "2026-11-25"), null);
  assert.equal(sampleDateError("2026-11-26", "2026-11-25"), "The sample date cannot be in the future.");
  assert.equal(sampleDateError("1999-12-31", "2026-11-25"), "The sample date is too far in the past.");
  for (const bad of ["", "25-11-2026", "2026-02-30", "2026-13-01"]) {
    assert.equal(sampleDateError(bad, "2026-11-25"), "Enter a valid date as YYYY-MM-DD.", bad);
  }
});

test("coordinates round to 2 decimals", () => {
  assert.equal(roundCoordinate(12.97654), 12.98);
  assert.equal(roundCoordinate(77.5), 77.5);
});

test("gauge for TDS 800 against 500 and 2000", () => {
  const g = gaugeLayout({ value: 800, acceptableMin: null, acceptableMax: 500, permissibleMax: 2000 });
  assert.deepEqual(g.domain, [0, 2600]);
  const byKind = Object.fromEntries(g.segments.map((s) => [s.kind, s]));
  assert.ok(!("below" in byKind));
  assert.equal(byKind.acceptable.from, 0);
  assert.ok(Math.abs(byKind.acceptable.to - (500 / 2600) * 100) < 1e-9);
  assert.ok(Math.abs(byKind.permissible.to - (2000 / 2600) * 100) < 1e-9);
  assert.ok(Math.abs(byKind.above.to - 100) < 1e-9);
  assert.ok(Math.abs(g.marker - (800 / 2600) * 100) < 1e-9);
});

test("gauge for pH uses a fixed 0 to 14 scale and has a low segment", () => {
  const g = gaugeLayout({
    value: 7.4,
    acceptableMin: 6.5,
    acceptableMax: 8.5,
    permissibleMax: 8.5,
    domain: [0, 14],
  });
  const kinds = g.segments.map((s) => s.kind);
  assert.deepEqual(kinds, ["below", "acceptable", "above"]);
  assert.ok(Math.abs(g.marker - (7.4 / 14) * 100) < 1e-9);
});

test("gauge marker is clamped and segments are contiguous", () => {
  const g = gaugeLayout({ value: 99, acceptableMin: null, acceptableMax: 0.3, permissibleMax: 0.3 });
  assert.equal(g.marker, (99 / (99 * 1.3)) * 100);
  let edge = 0;
  for (const s of g.segments) {
    assert.ok(Math.abs(s.from - edge) < 1e-9);
    edge = s.to;
  }
  assert.ok(Math.abs(edge - 100) < 1e-9);
  const off = gaugeLayout({ value: -5, acceptableMin: null, acceptableMax: 10, permissibleMax: 10, domain: [0, 20] });
  assert.equal(off.marker, 0);
});

test("formatters", () => {
  assert.equal(formatNumber(7.4), "7.4");
  assert.equal(formatNumber(7.456, 2), "7.46");
  assert.equal(formatNumber(320, 2), "320");
  assert.equal(formatNumber(null), "n/a");
  assert.equal(formatDate("2026-11-05"), "5 Nov 2026");
  assert.equal(formatDate("2026-11-05T10:00:00Z"), "5 Nov 2026");
  assert.equal(formatMonth("2026-03"), "Mar 2026");
  assert.equal(todayLocal(new Date(2026, 10, 5)), "2026-11-05");
});
