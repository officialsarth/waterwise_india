import Link from "next/link";
import type { ReactNode } from "react";

import { Container, PageHeader } from "@/components/ui/Container";

export function ContentPage({
  title,
  intro,
  children,
  back,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <Container className="py-10 sm:py-14">
      {back ? (
        <p className="mb-4">
          <Link href={back.href} className="font-bold text-primary underline underline-offset-2">
            {back.label}
          </Link>
        </p>
      ) : null}
      <PageHeader title={title}>{intro}</PageHeader>
      <div className="prose-page mt-6">{children}</div>
    </Container>
  );
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <aside className="mt-6 rounded-md border-l-4 border-accent bg-accent-soft p-4 text-accent-ink">
      <p className="font-bold">{title}</p>
      <div className="mt-1">{children}</div>
    </aside>
  );
}
