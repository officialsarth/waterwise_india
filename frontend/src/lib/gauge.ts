// Geometry for the limit gauge. Percentages are positions along a bar, left to right.

export type GaugeInput = {
  value: number;
  acceptableMin: number | null;
  acceptableMax: number | null;
  permissibleMax: number | null;
  /** Fixed scale, for values with a natural range such as pH. */
  domain?: [number, number];
};

export type GaugeSegment = {
  kind: "below" | "acceptable" | "permissible" | "above";
  from: number;
  to: number;
};

export type GaugeLayout = { segments: GaugeSegment[]; marker: number; domain: [number, number] };

export function gaugeLayout(input: GaugeInput): GaugeLayout {
  const { value, acceptableMin, acceptableMax, permissibleMax } = input;
  const upperLimit = permissibleMax ?? acceptableMax ?? value;
  const domain: [number, number] = input.domain ?? [0, Math.max(upperLimit, value, 1e-9) * 1.3];
  const [lo, hi] = domain;
  const span = hi - lo;
  const pct = (x: number) => Math.min(100, Math.max(0, ((x - lo) / span) * 100));

  const accLow = acceptableMin ?? lo;
  const accHigh = acceptableMax ?? hi;
  const permHigh = permissibleMax ?? accHigh;

  const segments: GaugeSegment[] = [];
  const add = (kind: GaugeSegment["kind"], from: number, to: number) => {
    const a = pct(from);
    const b = pct(to);
    if (b - a > 0.0001) segments.push({ kind, from: a, to: b });
  };
  add("below", lo, accLow);
  add("acceptable", accLow, accHigh);
  add("permissible", accHigh, permHigh);
  add("above", permHigh, hi);

  return { segments, marker: pct(value), domain };
}

/** pH has a natural 0 to 14 scale. Everything else scales to its limit. */
export function domainFor(parameter: string): [number, number] | undefined {
  return parameter === "ph" ? [0, 14] : undefined;
}
