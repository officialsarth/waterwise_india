import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/content/ContentPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "About",
  description: `What ${site.name} is, what it does with your water test values, and what it does not do.`,
};

export default function AboutPage() {
  return (
    <ContentPage
      title={`About ${site.name}`}
      intro="A free tool that turns six water test values into plain guidance for Indian households."
    >
      <h2>What it does</h2>
      <p>
        You enter pH, TDS, total hardness, iron, chloride and alkalinity, and optionally calcium hardness.
        The <Link href="/analyzer">analyzer</Link> compares them with the BIS IS 10500:2012 drinking water
        limits, estimates scaling in a kettle and a geyser, suggests a detergent dose and says whether RO, a
        softener, iron removal, or none of these, fits your water.
      </p>
      <h2>Accounts and public data</h2>
      <p>
        You can use the analyzer without an account. If you create one, you can save samples and track them
        over time. Every saved sample is public, with your username and the district it was taken in, so
        people can see what water looks like across India. See{" "}
        <Link href="/public-data">public data</Link> and the <Link href="/privacy">privacy policy</Link>.
      </p>
      <h2>What it does not do</h2>
      <ul>
        <li>It does not diagnose illness or replace a doctor.</li>
        <li>It does not replace a laboratory test. Confirm results at an NABL accredited laboratory.</li>
        <li>It does not test for bacteria, fluoride, arsenic, nitrate, heavy metals or pesticides.</li>
        <li>It does not sell water treatment equipment or recommend brands.</li>
      </ul>
      <h2>Where the numbers come from</h2>
      <p>
        Limits come from the Bureau of Indian Standards, with WHO as a secondary reference. Calculations
        and every source are listed on the <Link href="/methodology">methodology</Link> page. Values on the
        site come from your input or from samples that users shared. Nothing is invented or estimated for
        display.
      </p>
    </ContentPage>
  );
}
