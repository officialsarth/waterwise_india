import type { Metadata } from "next";

import { PublicDataView } from "@/components/public/PublicDataView";
import { Container, PageHeader } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Public water data",
  description:
    "Browse water test samples shared by users across India. Filter by state, district, water source and date, with a table and charts.",
};

export default function PublicDataPage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Public water data">
        Water test samples that users chose to share, shown with their state and district. Filter
        them and see how the values compare.
      </PageHeader>
      <div className="mt-8">
        <PublicDataView />
      </div>
    </Container>
  );
}
