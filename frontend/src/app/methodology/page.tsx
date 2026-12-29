import type { Metadata } from "next";

import Link from "next/link";

import { ContentPage, Note } from "@/components/content/ContentPage";
import { SOURCE_LIST } from "@/content/sources";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Methodology",
  description:
    "The formulas, rules and sources behind the analysis: Langelier and Ryznar indices, descaling bands, detergent dosing, treatment rules and BIS limits.",
};

const mono = "block overflow-x-auto rounded-md bg-primary-soft p-3 text-sm font-bold";

export default function MethodologyPage() {
  return (
    <ContentPage
      title="Methodology"
      intro={`Every number ${site.shortName} shows comes from your input and the formulas and rules on this page.`}
    >
      <h2>What you enter</h2>
      <p>
        pH, total dissolved solids (TDS), total hardness, calcium hardness (optional), iron, chloride and
        total alkalinity. Hardness and alkalinity are in mg/L as CaCO3. TDS, iron and chloride are in mg/L.
        Values outside the allowed input ranges are rejected, not corrected.
      </p>

      <h2>Comparison with the standard</h2>
      <p>
        Each value is compared with the BIS IS 10500:2012 acceptable and permissible limits, then given one
        status: within the acceptable limit, above acceptable but within permissible, or above permissible.
        pH has a lower and an upper acceptable bound. The limits were checked against the published
        standard text on 25 November 2026.
      </p>
      <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[28rem] border border-line text-left">
        <caption className="sr-only">BIS IS 10500:2012 limits used</caption>
        <thead className="bg-primary-soft">
          <tr>
            <th scope="col" className="px-3 py-2">Parameter</th>
            <th scope="col" className="px-3 py-2">Acceptable</th>
            <th scope="col" className="px-3 py-2">Permissible</th>
            <th scope="col" className="px-3 py-2">Clause</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["pH", "6.5 to 8.5", "No relaxation", "Table 1, serial iii"],
            ["TDS (mg/L)", "500", "2000", "Table 1, serial vi"],
            ["Total hardness (mg/L as CaCO3)", "200", "600", "Table 2, serial xxiii"],
            ["Chloride (mg/L)", "250", "1000", "Table 2, serial viii"],
            ["Iron (mg/L)", "0.3", "No relaxation", "Table 2, serial xii"],
            ["Total alkalinity (mg/L as CaCO3)", "200", "600", "Table 2, serial xxii"],
          ].map((row) => (
            <tr key={row[0]} className="border-t border-line">
              <th scope="row" className="px-3 py-2 font-bold">{row[0]}</th>
              <td className="px-3 py-2">{row[1]}</td>
              <td className="px-3 py-2">{row[2]}</td>
              <td className="px-3 py-2">{row[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p>
        The standard also says that manganese and iron together must not exceed 0.3 mg/L. This site does
        not take a manganese value. A BIS working group is reviewing IS 10500:2012, so these limits may
        change.
      </p>

      <h2>Langelier Saturation Index</h2>
      <code className={mono}>LSI = pH - pHs</code>
      <code className={`${mono} mt-2`}>pHs = (9.3 + A + B) - (C + D)</code>
      <ul>
        <li>A = (log10(TDS) - 1) / 10</li>
        <li>B = -13.12 x log10(T + 273) + 34.55, with T in degrees C</li>
        <li>C = log10(calcium hardness as CaCO3) - 0.4</li>
        <li>D = log10(total alkalinity as CaCO3)</li>
      </ul>
      <p>
        The index is calculated at 25 degrees C (tap), 60 degrees C (geyser) and 100 degrees C (kettle).
        If calcium hardness is not given, it is taken as 70 percent of total hardness and the result says
        so. This is the widely used approximation form of the Langelier method. Standard Methods describes
        how saturation indices are used to judge scale-forming and scale-dissolving tendencies. If a value
        falls outside the ranges the approximation is meant for, the result carries a warning.
      </p>
      <p>
        Classes: below -2 severely corrosive tendency, -2 to -0.5 corrosive tendency, -0.5 to 0.5 near
        balance, 0.5 to 2 scale-forming tendency, above 2 strongly scale-forming tendency.
      </p>

      <h2>Ryznar index</h2>
      <code className={mono}>RI = 2 x pHs - pH</code>
      <p>
        Classes: below 5.5 heavy scale tendency, 5.5 to 6.2 scale tendency, 6.2 to 6.8 near balance, 6.8 to
        8.5 corrosive tendency, above 8.5 severely corrosive tendency.
      </p>

      <h2>Chloride corrosion flag</h2>
      <p>
        Chloride below 250 mg/L is low, 250 to 1000 mg/L is elevated and above 1000 mg/L is high. The
        bands copy the BIS acceptable and permissible limits.
      </p>

      <h2>Descaling intervals</h2>
      <p>
        The interval comes from the LSI at the appliance&apos;s temperature, using the band tables in the{" "}
        <Link href="/guides/scaling">scaling guide</Link>. These bands are rough household estimates chosen for
        this site. They are not from a standard or an appliance maker, so follow the appliance&apos;s manual.
      </p>

      <h2>Detergent dosing</h2>
      <p>
        Classes use total hardness: soft up to 60, moderately hard 61 to 120, hard 121 to 180 and very hard
        above 180 mg/L as CaCO3. The dose multiplier is 1.0, 1.0, 1.25 and 1.5 of the detergent pack&apos;s
        standard dose. The multipliers are rough estimates for this site, not a manufacturer instruction.
      </p>

      <h2>Treatment recommendation</h2>
      <ul>
        <li>Iron above 0.3 mg/L: pre-treat the iron first.</li>
        <li>TDS above 500 mg/L or chloride above 250 mg/L: RO.</li>
        <li>Total hardness above 180 mg/L: ion exchange softener.</li>
        <li>Both when RO and a softener are each triggered. Neither otherwise.</li>
        <li>Very low TDS (below 150 mg/L): a warning that RO may leave water tasting flat.</li>
      </ul>
      <code className={mono}>sodium added = hardness x 2 x 22.99 / 100.09</code>
      <p>
        This is the sodium added when hardness (as CaCO3, mg/L) is fully exchanged. Two sodium ions replace
        one calcium or magnesium ion, and 100.09 is the molar mass of CaCO3. It is about 0.46 mg/L of sodium per
        mg/L of hardness.
      </p>

      <h2>Optional cross-check</h2>
      <p>
        The server can compare the LSI with the PHREEQC geochemical model through the phreeqpython package.
        It is off by default and is only a developer cross-check. It does not change what you see.
      </p>

      <h2>What this cannot do</h2>
      <ul>
        <li>It cannot test for bacteria, fluoride, arsenic, nitrate, heavy metals or pesticides.</li>
        <li>Home test kits are screening tools. Their accuracy varies.</li>
        <li>
          Samples shared by users are not checked and are not official monitoring data.
        </li>
      </ul>
      <Note title="Confirm with a laboratory">
        Before you buy treatment equipment or make a health decision, confirm your results at a laboratory
        accredited by NABL for drinking water testing.
      </Note>

      <h2>Source register</h2>
      <ul>
        {SOURCE_LIST.map((s) => (
          <li key={s.id}>
            <a href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            , {s.publisher}. {s.used}
          </li>
        ))}
      </ul>
    </ContentPage>
  );
}
