import type { Metadata } from "next";
import Link from "next/link";

import { SourceList } from "@/components/content/Cite";
import { ContentPage, Note } from "@/components/content/ContentPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: `The terms for using ${site.name}, the references it relies on, and the limits of its advice.`,
};

export default function TermsPage() {
  return (
    <ContentPage
      title="Terms and conditions"
      intro="Plain terms for using this site. By using it you agree to them."
    >
      <Note title="Advice, not a guarantee">
        {site.name} advises. It does not guarantee that your water is safe or unsafe, that a treatment will
        work, or that an appliance will last a given time.
      </Note>

      <h2>What the site provides</h2>
      <p>
        A tool that compares water test values you enter with published limits, calculates scaling
        indices, and gives general guidance on filtration, descaling and detergent use. It is for
        information. It is not medical, engineering or legal advice.
      </p>

      <h2>References the guidance relies on</h2>
      <p>
        Guidance is based on the Bureau of Indian Standards IS 10500:2012 limits, with the World Health
        Organization drinking-water guidelines as a secondary reference. The methods and the full list of
        sources are on the <Link href="/methodology">methodology</Link> page. Standards are revised from
        time to time, and this site may lag behind a new edition.
      </p>

      <h2>Your responsibilities</h2>
      <ul>
        <li>Enter values you believe are correct. Results are only as good as the input.</li>
        <li>Confirm important results at a laboratory accredited by NABL before you act on them.</li>
        <li>Follow your appliance maker&apos;s instructions over any interval or dose shown here.</li>
        <li>
          Ask a doctor before changing water for infants, for people with kidney conditions or for people on
          low-sodium diets.
        </li>
      </ul>

      <h2>Accounts</h2>
      <ul>
        <li>
          A username is 3 to 20 characters: lowercase letters, digits and underscores. It is unique without
          regard to case. A password has at least 8 characters.
        </li>
        <li>
          Accounts have no email address, so a lost password cannot be recovered. Keep it safe.
        </li>
        <li>You are responsible for activity under your account.</li>
        <li>We may remove an account or a sample that abuses the site or is clearly false.</li>
      </ul>

      <h2>Public samples</h2>
      <p>
        Every saved sample is public. Anyone can see its values, state, district, date, water source and
        your username. You confirm this when you save a sample. Do not save a sample you do not have the
        right to share. You can delete a sample or your account at any time.
      </p>

      <h2>Limits of liability</h2>
      <p>
        The site is provided as it is. To the extent the law allows, the site owner is not liable for loss
        arising from use of, or reliance on, the results, the public data or any treatment, appliance or
        purchase decision based on them. Nothing in these terms limits any right you have under law that
        cannot be limited.
      </p>

      <h2>Changes and governing law</h2>
      <p>
        We may update these terms, and the date of the latest update will be shown on this page. These terms
        are governed by the laws of India.
      </p>

      <p>
        See also the <Link href="/privacy">privacy policy</Link>.
      </p>
      <SourceList ids={["bis", "who"]} />
    </ContentPage>
  );
}
