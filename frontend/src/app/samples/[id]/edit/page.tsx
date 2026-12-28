import type { Metadata } from "next";
import { Suspense } from "react";

import { EditSampleView } from "@/components/samples/EditSampleView";
import { Container, PageHeader } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Edit water sample",
  robots: { index: false },
};

export default function EditSamplePage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Edit water sample">
        Saving changes runs the analysis again and replaces the earlier result.
      </PageHeader>
      <div className="mt-8">
        <Suspense fallback={null}>
          <EditSampleView />
        </Suspense>
      </div>
    </Container>
  );
}
