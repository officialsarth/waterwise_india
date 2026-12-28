import type { Metadata } from "next";
import Link from "next/link";

import { Cite, SourceList } from "@/components/content/Cite";
import { ContentPage, Note } from "@/components/content/ContentPage";
import { CARE_GROUPS, PARAMETER_GUIDES } from "@/content/parameters";

export const metadata: Metadata = {
  title: "Health and guidelines",
  description:
    "BIS IS 10500:2012 limits for pH, TDS, hardness, iron, chloride and alkalinity, with WHO as a secondary reference, and what each means for health, taste, skin, hair and appliances.",
};

export default function HealthPage() {
  return (
    <ContentPage
      title="Health and guidelines"
      intro="The limits this site compares your water with, and what each parameter can mean for you and your appliances."
    >
      <p>
        The main reference is <Cite id="bis" />, the Indian standard for drinking water. It gives an{" "}
        <strong>acceptable limit</strong> and a <strong>permissible limit</strong>. Water within the
        acceptable limit is preferred. The permissible limit applies only where no alternate source is
        available. <Cite id="who" /> is a secondary reference. The BIS standard is under review by a BIS
        working group, so limits may change in a later edition.
      </p>
      <Note title="Not medical advice">
        This site describes what a reading can mean. It does not diagnose, treat or promise anything about
        your health. Confirm results at an NABL accredited laboratory and ask a doctor about any health
        concern.
      </Note>

      <h2>Take extra care in these cases</h2>
      <ul>
        {CARE_GROUPS.map((g) => (
          <li key={g.title}>
            <strong>{g.title}.</strong> {g.text}
          </li>
        ))}
      </ul>

      {PARAMETER_GUIDES.map((p) => (
        <section key={p.key} aria-labelledby={p.key}>
          <h2 id={p.key} className="scroll-mt-24">
            {p.name}
          </h2>
          <p>
            <strong>BIS IS 10500:2012 ({p.unit}):</strong> {p.bis}
          </p>
          <p>
            <strong>WHO:</strong> {p.who}
          </p>
          <dl className="mt-3 space-y-3">
            {(
              [
                ["Health", p.health],
                ["Taste", p.taste],
                ["Skin", p.skin],
                ["Hair", p.hair],
                ["Appliances", p.appliances],
                ["What to do next", p.next],
              ] as const
            ).map(([label, text]) => (
              <div key={label}>
                <dt className="font-bold">{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <h2>About the taste, skin and hair notes</h2>
      <p>
        The BIS and WHO documents set the limits and describe taste and appearance thresholds. The notes on
        skin and hair are general household experience. They are not taken from either document and effects
        differ between people.
      </p>
      <p>
        For how your results are worked out, see the <Link href="/methodology">methodology</Link>.
      </p>
      <SourceList ids={["bis", "who", "jjm", "nabl"]} />
    </ContentPage>
  );
}
