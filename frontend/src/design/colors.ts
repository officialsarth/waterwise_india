// Single source for the palette. tailwind.config.ts reads it and contrast.test.ts checks it.
// Solid colours only. One warm accent (turmeric amber), used for the main call to action.

export const colors = {
  canvas: "#F4F7F7",
  surface: "#FFFFFF",
  ink: "#14262A",
  muted: "#4B5F64",
  line: "#D2DCDD",
  // Borders of form controls. Needs 3:1 against surface and canvas.
  control: "#7D9296",
  deep: "#052F35",
  primary: { DEFAULT: "#0B4F58", hover: "#073F47", soft: "#E3F0F0" },
  accent: { DEFAULT: "#E9A23B", hover: "#D98F22", soft: "#FCEFD8", ink: "#7A4A00" },
  ok: { DEFAULT: "#1F7A4D", soft: "#E3F3EA" },
  warn: { DEFAULT: "#8A5700", soft: "#FCEFD8" },
  bad: { DEFAULT: "#B3261E", soft: "#FBE7E5" },
  info: { DEFAULT: "#1D5F9E", soft: "#E4EEF8" },
  // Text on the deep footer.
  onDeep: "#E3F0F0",
  onDeepMuted: "#A9C9CC",
} as const;
