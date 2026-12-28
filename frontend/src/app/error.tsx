"use client";

import { Button } from "@/components/ui/Button";
import { Container, PageHeader } from "@/components/ui/Container";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <Container className="py-14">
      <PageHeader title="This page failed to load">
        Something went wrong on our side. Try again, and if it keeps happening, use the contact
        page.
      </PageHeader>
      <div className="mt-8">
        <Button onClick={reset}>Try again</Button>
      </div>
    </Container>
  );
}
