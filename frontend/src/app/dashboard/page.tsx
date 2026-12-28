import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardView } from "@/components/dashboard/DashboardView";
import { Container, PageHeader } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your saved water samples and how they change over time.",
  robots: { index: false },
};

export default function DashboardPage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Your dashboard">
        Your saved samples, how the scale tendency of your water changes, and tools to edit or
        delete what you shared.
      </PageHeader>
      <div className="mt-8">
        <Suspense fallback={null}>
          <DashboardView />
        </Suspense>
      </div>
    </Container>
  );
}
