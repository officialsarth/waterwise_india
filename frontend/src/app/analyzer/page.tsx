import type { Metadata } from "next";

import { AnalyzerView } from "@/components/analyzer/AnalyzerView";
import { Container, PageHeader } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Water analyzer",
  description:
    "Enter your water test results to compare them with BIS drinking water limits and get kettle, geyser, detergent and RO or softener guidance for India.",
};

export default function AnalyzerPage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Water analyzer">
        Enter the values from your water test. Nothing is saved unless you choose to save it, and
        you do not need an account to analyze.
      </PageHeader>
      <div className="mt-8">
        <AnalyzerView />
      </div>
    </Container>
  );
}
