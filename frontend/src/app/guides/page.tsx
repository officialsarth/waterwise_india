import type { Metadata } from "next";
import Link from "next/link";

import { Container, PageHeader } from "@/components/ui/Container";
import { GUIDES } from "@/content/guides";

export const metadata: Metadata = {
  title: "Water guides",
  description:
    "Plain language guides on hardness, the Langelier index, scaling, RO versus softener, iron, chloride and common water issues in India.",
};

export default function GuidesPage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Guides">
        Short explanations of what the numbers in a water test mean and what to do about them.
      </PageHeader>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug} className="rounded-lg border border-line bg-surface p-5">
            <h2 className="text-xl font-bold tracking-tight">
              <Link href={`/guides/${g.slug}`} className="text-primary underline underline-offset-2">
                {g.title}
              </Link>
            </h2>
            <p className="mt-2 text-muted">{g.summary}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-prose">
        For limits and health notes on each parameter, see{" "}
        <Link href="/health-and-guidelines" className="font-bold text-primary underline underline-offset-2">
          Health and guidelines
        </Link>
        .
      </p>
    </Container>
  );
}
