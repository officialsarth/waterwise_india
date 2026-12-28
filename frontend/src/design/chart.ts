// Chart colours. Validated with the dataviz skill's validate_palette.js on a white surface:
// lightness band, chroma floor, colour-blind separation and normal-vision separation all pass.
// Orange and aqua sit just under 3:1 against white, so every chart that uses them also ships
// a legend, direct labels, distinct dash patterns and a table view.
export const SERIES = {
  blue: "#257de0",
  orange: "#f47230",
  aqua: "#00b894",
} as const;

export const CHART_INK = {
  grid: "#E7E7E7",
  axis: "#C2C2C2",
  text: "#4B5F64",
  surface: "#FFFFFF",
} as const;
