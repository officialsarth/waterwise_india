import type { Metadata } from "next";
import { Suspense } from "react";

import { AddSampleView } from "@/components/samples/AddSampleView";
import { Container, PageHeader } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Add a water sample",
  description: "Save a water test result with its district so you can track it and share it publicly.",
  robots: { index: false },
};

export default function AddSamplePage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Add a water sample">
        Saving stores the values, runs the analysis and makes the sample public with its district.
      </PageHeader>
      <div className="mt-8">
        <Suspense fallback={null}>
          <AddSampleView />
        </Suspense>
      </div>
    </Container>
  );
}
