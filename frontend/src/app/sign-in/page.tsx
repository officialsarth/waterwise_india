import type { Metadata } from "next";
import { Suspense } from "react";

import { SignInForm } from "@/components/auth/SignInForm";
import { Container, PageHeader } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to save water samples and see your dashboard.",
  robots: { index: false },
};

export default function SignInPage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Sign in">Sign in to save samples and see how your water changes over time.</PageHeader>
      <div className="mt-8 max-w-md">
        <Suspense fallback={null}>
          <SignInForm />
        </Suspense>
      </div>
    </Container>
  );
}
