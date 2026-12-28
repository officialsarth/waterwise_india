import type { Metadata } from "next";
import { Suspense } from "react";

import { SignUpForm } from "@/components/auth/SignUpForm";
import { Container, PageHeader } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create an account with a username and password to save water samples. No email needed.",
  robots: { index: false },
};

export default function SignUpPage() {
  return (
    <Container className="py-10 sm:py-14">
      <PageHeader title="Create an account">
        You only need a username and a password. The analyzer works without an account, and an
        account lets you save samples.
      </PageHeader>
      <div className="mt-8 max-w-md">
        <Suspense fallback={null}>
          <SignUpForm />
        </Suspense>
      </div>
    </Container>
  );
}
