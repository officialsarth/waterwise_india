import type { Config } from "tailwindcss";

import { colors } from "./src/design/colors";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    // Replacing (not extending) the defaults keeps stray palette colours and pill radii out.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      canvas: colors.canvas,
      surface: colors.surface,
      ink: colors.ink,
      muted: colors.muted,
      line: colors.line,
      control: colors.control,
      deep: colors.deep,
      primary: colors.primary,
      accent: colors.accent,
      ok: colors.ok,
      warn: colors.warn,
      bad: colors.bad,
      info: colors.info,
      "on-deep": colors.onDeep,
      "on-deep-muted": colors.onDeepMuted,
    },
    // Corners stay between 3 and 6 px. There is deliberately no "full".
    borderRadius: { none: "0", sm: "3px", DEFAULT: "5px", md: "5px", lg: "6px" },
    fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
    fontSize: {
      xs: ["0.8125rem", { lineHeight: "1.4" }],
      sm: ["0.9375rem", { lineHeight: "1.5" }],
      base: ["1.0625rem", { lineHeight: "1.6" }],
      lg: ["1.1875rem", { lineHeight: "1.5" }],
      xl: ["1.4375rem", { lineHeight: "1.35" }],
      "2xl": ["1.8125rem", { lineHeight: "1.25" }],
      "3xl": ["2.3125rem", { lineHeight: "1.15" }],
      "4xl": ["2.9375rem", { lineHeight: "1.08" }],
    },
    extend: {
      maxWidth: { page: "72rem", prose: "40rem" },
    },
  },
  plugins: [],
};

export default config;
