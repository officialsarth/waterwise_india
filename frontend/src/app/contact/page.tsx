import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage } from "@/components/content/ContentPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `How to reach the ${site.name} team about corrections, data removal and feedback.`,
};

// Set NEXT_PUBLIC_CONTACT_EMAIL at build time. The address is never hard coded in the repository.
const email = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim();

export default function ContactPage() {
  return (
    <ContentPage
      title="Contact"
      intro="Corrections, questions about your data, and feedback are welcome."
    >
      {email ? (
        <p>
          Email <a href={`mailto:${email}`}>{email}</a>. We read every message, but we cannot give water
          testing advice for your health or home, and we cannot recover a lost password because accounts
          have no email address.
        </p>
      ) : (
        <p>
          A contact address has not been set up for this site yet. The site owner can add one by setting
          NEXT_PUBLIC_CONTACT_EMAIL when deploying.
        </p>
      )}
      <h2>Before you write</h2>
      <ul>
        <li>
          To delete a sample or your whole account, use your <Link href="/dashboard">dashboard</Link>. It
          takes effect straight away and does not need a message.
        </li>
        <li>
          If a source or limit on this site looks wrong, tell us which page and which value, and include a
          link to the published text.
        </li>
        <li>For a health concern about your water, speak to a doctor or an NABL accredited laboratory.</li>
      </ul>
    </ContentPage>
  );
}
