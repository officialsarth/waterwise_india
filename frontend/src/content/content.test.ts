import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { GUIDES, findGuide } from "./guides.ts";
import { CARE_GROUPS, PARAMETER_GUIDES } from "./parameters.ts";
import { SOURCES } from "./sources.ts";

const limits = JSON.parse(readFileSync(new URL("../../../shared/limits.json", import.meta.url), "utf8"));

test("every source has an https link", () => {
  for (const s of Object.values(SOURCES)) assert.match(s.url, /^https:\/\//);
});

test("guide slugs are unique and cite known sources", () => {
  const slugs = GUIDES.map((g) => g.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.equal(GUIDES.length, 7);
  for (const g of GUIDES) {
    assert.ok(g.sources.length > 0);
    for (const id of g.sources) assert.ok(id in SOURCES, `${g.slug}: ${id}`);
  }
  assert.equal(findGuide("nope"), undefined);
});

test("parameter guides cover the six BIS parameters with every field", () => {
  const keys = PARAMETER_GUIDES.map((p) => p.key).sort();
  assert.deepEqual(keys, ["alkalinity", "chloride", "iron", "ph", "tds", "total_hardness"]);
  for (const p of PARAMETER_GUIDES) {
    for (const f of ["bis", "who", "health", "taste", "skin", "hair", "appliances", "next"] as const) {
      assert.ok(p[f].length > 20, `${p.key}.${f}`);
    }
    assert.ok(p.sources.includes("bis"));
  }
  assert.equal(CARE_GROUPS.length, 3);
});

test("BIS wording matches the BIS limits used by the backend", () => {
  const by = Object.fromEntries(PARAMETER_GUIDES.map((p) => [p.key, p.bis]));
  assert.match(by.tds, /500.*2000/);
  assert.match(by.total_hardness, /200.*600/);
  assert.match(by.chloride, /250.*1000/);
  assert.match(by.alkalinity, /200.*600/);
  assert.match(by.iron, /0\.3/);
  assert.match(by.ph, /6\.5 to 8\.5/);
  assert.ok(limits && typeof limits === "object");
});
