import type { Metadata } from "next";
import Link from "next/link";

import { ContentPage, Note } from "@/components/content/ContentPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `What ${site.name} stores, what is public, how long it is kept, how to delete it, and which cookie it uses.`,
};

export default function PrivacyPage() {
  return (
    <ContentPage
      title="Privacy policy"
      intro="What we store, what is public, and how you can remove it."
    >
      <Note title="Saved samples are public">
        Anything you save as a sample is visible to everyone, without signing in. The analyzer alone saves
        nothing.
      </Note>

      <h2>What we store</h2>
      <ul>
        <li>Your username and a salted hash of your password (Argon2id). We never store the password itself.</li>
        <li>
          Each sample you save: pH, TDS, total hardness, calcium hardness if given, iron, chloride,
          alkalinity, state, district, water source, sample date, and the analysis calculated from them.
        </li>
        <li>
          Optional device coordinates, rounded to 2 decimals (about 1 km), if you choose to add them. They
          are stored privately.
        </li>
        <li>We do not ask for or store your email address, phone number or real name.</li>
      </ul>

      <h2>What is public</h2>
      <p>
        For each saved sample: the test values, the state and district, the sample date, the water source
        and your username. Exact or rounded coordinates are never shown or returned by the public pages.
        Values entered in the analyzer without saving are not stored.
      </p>

      <h2>Cookies</h2>
      <p>
        One cookie, named ww_session, keeps you signed in. It is set only after you sign in or sign up, it
        is HttpOnly so scripts cannot read it, it is sent only over HTTPS in production, it uses SameSite
        Lax, and it expires after 7 days or when you sign out. We do not use advertising or analytics
        cookies.
      </p>

      <h2>Logs and security</h2>
      <p>
        To limit abuse, the server briefly counts requests per network address in memory. It is not written
        to the database. Our hosting providers may keep their own request logs under their own policies.
      </p>

      <h2>How long we keep data</h2>
      <p>
        A sample is kept until you delete it. An account is kept until you delete it. Deleting an account
        also deletes every sample and analysis it owns. Backups kept by the database provider may hold
        deleted data for a limited time under that provider&apos;s policy.
      </p>

      <h2>Deleting your data</h2>
      <ul>
        <li>Open a sample from your <Link href="/dashboard">dashboard</Link> and delete it.</li>
        <li>Delete your account from the dashboard. You will be asked for your password.</li>
        <li>
          Copies that other people made from the public pages while a sample was public are outside our
          control.
        </li>
      </ul>

      <h2>Children</h2>
      <p>
        The site is meant for adults managing a household water supply. Do not enter personal details about
        a child in a sample.
      </p>

      <h2>Changes</h2>
      <p>
        We will update this page if we change what we store. See also the{" "}
        <Link href="/terms">terms and conditions</Link> and <Link href="/contact">contact</Link>.
      </p>
    </ContentPage>
  );
}
