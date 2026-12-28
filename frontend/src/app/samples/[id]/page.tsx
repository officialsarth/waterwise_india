import type { Metadata } from "next";

import { SampleDetailView } from "@/components/samples/SampleDetailView";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Water sample",
  description: "A public water test sample with its analysis.",
  robots: { index: false },
};

export default function SamplePage() {
  return (
    <Container className="py-10 sm:py-14">
      <SampleDetailView />
    </Container>
  );
}
