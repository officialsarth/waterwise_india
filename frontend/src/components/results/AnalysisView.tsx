import type { ReactNode } from "react";

import { Alert } from "@/components/ui/Alert";
import { formatNumber } from "@/lib/format";
import { PLACE_LABELS, TREATMENT_LABELS } from "@/lib/labels";
import type { AnalysisResult, DescaleResult, GuidelineItem } from "@/lib/types";

import { GuidelineList } from "./GuidelineList";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Descale({ label, result }: { label: string; result: DescaleResult }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <h3 className="font-bold">{label}</h3>
      <p className="mt-2">{result.summary}</p>
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

const CHLORIDE_TONE = { low: "info", elevated: "warning", high: "error" } as const;

export function AnalysisView({
  analysis,
  guidelines,
}: {
  analysis: AnalysisResult;
  guidelines: GuidelineItem[];
}) {
  const { treatment, detergent, indices, descaling, chloride_corrosion: chloride } = analysis;
  const usesSoftener = treatment.recommendation === "ion_exchange" || treatment.recommendation === "both";

  return (
    <div>
      {analysis.warnings.length > 0 ? (
        <div className="space-y-3">
          {analysis.warnings.map((warning) => (
            <Alert key={warning} tone="warning">
              {warning}
            </Alert>
          ))}
        </div>
      ) : null}
      {analysis.calcium_assumed ? (
        <div className="mt-3">
          <Alert tone="info" title="Calcium hardness was assumed">
            It was set to {formatNumber(analysis.calcium_hardness_used, 1)} mg/L as CaCO3, which is
            70 percent of total hardness. Enter a measured value for a more reliable scale estimate.
          </Alert>
        </div>
      ) : null}

      <Section title="Compared with drinking water limits">
        <GuidelineList items={guidelines} />
        <div className="mt-4">
          <Alert tone="info" title="Take extra care in these cases">
            Infants, people with kidney conditions and anyone on a low-sodium diet should ask a
            doctor before changing their drinking water. These results do not diagnose anything.
          </Alert>
        </div>
      </Section>

      <Section title="Scale and corrosion tendency">
        <div className="overflow-x-auto rounded-lg border border-line bg-surface">
          <table className="w-full min-w-[34rem] text-left">
            <caption className="sr-only">Langelier and Ryznar indices by temperature</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-4 py-3 font-bold">Where</th>
                <th scope="col" className="px-4 py-3 font-bold">Langelier index</th>
                <th scope="col" className="px-4 py-3 font-bold">Ryznar index</th>
              </tr>
            </thead>
            <tbody>
              {(["tap", "geyser", "kettle"] as const).map((place) => {
                const row = indices[place];
                return (
                  <tr key={place} className="border-b border-line last:border-0">
                    <th scope="row" className="px-4 py-3 font-bold">{PLACE_LABELS[place]}</th>
                    <td className="px-4 py-3">
                      {row.lsi === null ? "Not calculated" : `${formatNumber(row.lsi)}, ${row.lsi_class}`}
                    </td>
                    <td className="px-4 py-3">
                      {row.ryznar === null ? "Not calculated" : `${formatNumber(row.ryznar)}, ${row.ryznar_class}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">
          A positive Langelier index means the water tends to leave scale. A negative one means it
          tends to attack metal. The two indices can disagree, and both are estimates.
        </p>
        <div className="mt-4">
          <Alert tone={CHLORIDE_TONE[chloride.level]} title={`Chloride corrosion flag: ${chloride.level}`}>
            {chloride.message}
          </Alert>
        </div>
      </Section>

      <Section title="Kettle and geyser descaling">
        <div className="grid gap-4 md:grid-cols-2">
          <Descale label="Kettle" result={descaling.kettle} />
          <Descale label="Geyser" result={descaling.geyser} />
        </div>
        <p className="mt-3 text-sm text-muted">
          These are estimates for ordinary household use. Follow your appliance maker&apos;s manual
          and descale sooner if you see scale.
        </p>
      </Section>

      <Section title="Detergent dose">
        <p>
          Your water is <strong>{detergent.hardness_class}</strong>. Start at{" "}
          <strong>{formatNumber(detergent.multiplier)} times</strong> the standard dose printed on
          your detergent pack.
        </p>
        <p className="mt-2 text-muted">{detergent.advice}</p>
      </Section>

      <Section title="Filtration advice">
        <p className="text-xl font-bold">{TREATMENT_LABELS[treatment.recommendation]}</p>
        {treatment.pretreatment_required ? (
          <div className="mt-3">
            <Alert tone="warning" title="Treat iron first">
              Iron is above the limit. Fit aeration or oxidation plus filtration before any softener
              or RO.
            </Alert>
          </div>
        ) : null}
        <h3 className="mt-4 font-bold">Why</h3>
        <List items={treatment.reasons} />
        <h3 className="mt-4 font-bold">What to do</h3>
        <List items={treatment.steps} />
        {usesSoftener ? (
          <p className="mt-4">
            If fully softened, this water would gain about{" "}
            <strong>{formatNumber(treatment.sodium_added_mg_l, 1)} mg/L</strong> of sodium.
          </p>
        ) : null}
        {treatment.warnings.length > 0 ? (
          <div className="mt-4 space-y-3">
            {treatment.warnings.map((warning) => (
              <Alert key={warning} tone="warning">
                {warning}
              </Alert>
            ))}
          </div>
        ) : null}
      </Section>

      <Section title="Assumptions and formulas">
        <details className="rounded-lg border border-line bg-surface p-4">
          <summary className="cursor-pointer font-bold">Show how these numbers were worked out</summary>
          <div className="mt-4 space-y-4 text-sm">
            <div>
              <h3 className="font-bold">Assumptions</h3>
              <List items={Array.from(new Set([...analysis.assumptions, ...treatment.assumptions, ...descaling.kettle.assumptions, ...detergent.assumptions]))} />
            </div>
            <div>
              <h3 className="font-bold">Scale and corrosion indices</h3>
              <List items={analysis.index_formulas} />
              <p className="mt-2">Chloride flag: {chloride.rule}.</p>
            </div>
            <div>
              <h3 className="font-bold">Descaling interval</h3>
              <p className="mt-2">{descaling.kettle.formula}</p>
            </div>
            <div>
              <h3 className="font-bold">Detergent dose</h3>
              <p className="mt-2">{detergent.formula}</p>
            </div>
            <div>
              <h3 className="font-bold">Filtration rules</h3>
              <p className="mt-2">{treatment.formula}</p>
            </div>
            <p className="text-muted">Calculation engine version {analysis.engine_version}.</p>
          </div>
        </details>
      </Section>

      <p className="mt-8 text-sm text-muted">
        These results are guidance, not a guarantee of safety. Confirm anything that affects health
        with an NABL-accredited laboratory or a qualified professional.
      </p>
    </div>
  );
}
