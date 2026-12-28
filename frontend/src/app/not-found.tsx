import type { Metadata } from "next";

import { Container, PageHeader } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <Container className="py-14">
      <PageHeader title="Page not found">
        The address may be mistyped, or the page may have moved. Go back to the start or open the
        analyzer.
      </PageHeader>
      <div className="mt-8 flex flex-wrap gap-3">
        <LinkButton href="/" variant="primary">
          Go to the home page
        </LinkButton>
        <LinkButton href="/analyzer" variant="secondary">
          Open the analyzer
        </LinkButton>
      </div>
    </Container>
  );
}
