import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { FOOTER_GROUPS, site } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-deep text-on-deep">
      <Container className="py-10">
        <div className="grid gap-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <p className="text-lg font-bold">{site.name}</p>
            <p className="mt-2 max-w-xs text-sm text-on-deep-muted">
              Guidance only. Confirm important results with an NABL-accredited laboratory or a
              qualified professional.
            </p>
          </div>
          {FOOTER_GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className="font-bold">{group.title}</p>
              <ul className="mt-2 space-y-1">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-block py-1 text-on-deep-muted underline underline-offset-2 hover:text-on-deep"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>
    </footer>
  );
}
