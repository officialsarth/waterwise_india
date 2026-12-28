import assert from "node:assert/strict";
import { test } from "node:test";

import { colors as c } from "./colors.ts";
import { contrast } from "./contrast.ts";

// [description, foreground, background, minimum ratio]. 4.5 is WCAG AA for body text,
// 3 is AA for large text, icons and control borders.
const PAIRS: [string, string, string, number][] = [
  ["body text on canvas", c.ink, c.canvas, 4.5],
  ["body text on surface", c.ink, c.surface, 4.5],
  ["muted text on canvas", c.muted, c.canvas, 4.5],
  ["muted text on surface", c.muted, c.surface, 4.5],
  ["muted text on primary soft", c.muted, c.primary.soft, 4.5],
  ["primary link on surface", c.primary.DEFAULT, c.surface, 4.5],
  ["primary link on canvas", c.primary.DEFAULT, c.canvas, 4.5],
  ["white on primary button", c.surface, c.primary.DEFAULT, 4.5],
  ["white on primary hover", c.surface, c.primary.hover, 4.5],
  ["ink on accent button", c.ink, c.accent.DEFAULT, 4.5],
  ["ink on accent hover", c.ink, c.accent.hover, 4.5],
  ["accent ink on accent soft", c.accent.ink, c.accent.soft, 4.5],
  ["accent ink on surface", c.accent.ink, c.surface, 4.5],
  ["ok on ok soft", c.ok.DEFAULT, c.ok.soft, 4.5],
  ["warn on warn soft", c.warn.DEFAULT, c.warn.soft, 4.5],
  ["bad on bad soft", c.bad.DEFAULT, c.bad.soft, 4.5],
  ["bad on surface", c.bad.DEFAULT, c.surface, 4.5],
  ["info on info soft", c.info.DEFAULT, c.info.soft, 4.5],
  ["footer text on deep", c.onDeep, c.deep, 4.5],
  ["footer muted text on deep", c.onDeepMuted, c.deep, 4.5],
  ["control border on surface", c.control, c.surface, 3],
  ["control border on canvas", c.control, c.canvas, 3],
  ["focus ring (primary) on canvas", c.primary.DEFAULT, c.canvas, 3],
  ["focus ring (accent) on deep", c.accent.DEFAULT, c.deep, 3],
];

for (const [name, fg, bg, min] of PAIRS) {
  test(`contrast: ${name}`, () => {
    const ratio = contrast(fg, bg);
    assert.ok(ratio >= min, `${name}: ${ratio.toFixed(2)} is below ${min} (${fg} on ${bg})`);
  });
}

test("contrast helper matches known WCAG values", () => {
  assert.equal(contrast("#000000", "#FFFFFF").toFixed(2), "21.00");
  assert.equal(contrast("#FFFFFF", "#FFFFFF").toFixed(2), "1.00");
  // #767676 on white is the classic 4.54 borderline AA grey.
  assert.equal(contrast("#767676", "#FFFFFF").toFixed(2), "4.54");
});
