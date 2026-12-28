"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button, buttonClasses } from "@/components/ui/Button";
import { Wordmark } from "@/components/ui/Logo";
import { NAV, site } from "@/config/site";
import { useAuth } from "@/context/auth";

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const { status, username, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const navLink = (href: string, label: string, mobile: boolean) => {
    const active = isActive(pathname, href);
    const base = mobile
      ? "block border-l-4 py-3 pl-3 font-bold"
      : "inline-flex min-h-11 items-center border-b-2 px-1 font-bold";
    const state = active
      ? "border-primary text-primary"
      : "border-transparent text-ink hover:text-primary";
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${base} ${state}`}>
        {label}
      </Link>
    );
  };

  const actions = (mobile: boolean) => {
    if (status === "loading") return null;
    const stack = mobile ? "flex flex-col gap-3" : "flex items-center gap-2";
    if (status === "authed") {
      return (
        <div className={stack}>
          {mobile ? null : <span className="hidden px-2 text-sm text-muted 2xl:inline">Signed in as {username}</span>}
          <Link href="/dashboard" className={buttonClasses({ variant: "ghost", fullWidth: mobile })}>
            Dashboard
          </Link>
          <Link href="/add-sample" className={buttonClasses({ variant: "secondary", fullWidth: mobile })}>
            Add sample
          </Link>
          <Button variant="ghost" fullWidth={mobile} onClick={() => void signOut()}>
            Sign out
          </Button>
          {mobile ? <p className="text-sm text-muted">Signed in as {username}</p> : null}
        </div>
      );
    }
    return (
      <div className={stack}>
        <Link href="/sign-in" className={buttonClasses({ variant: "ghost", fullWidth: mobile })}>
          Sign in
        </Link>
        <Link href="/sign-up" className={buttonClasses({ variant: "primary", fullWidth: mobile })}>
          Sign up
        </Link>
      </div>
    );
  };

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex min-h-16 w-full max-w-page items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label={`${site.name} home`} className="rounded">
          <Wordmark name={site.name} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 xl:flex">
          {NAV.map((item) => navLink(item.href, item.label, false))}
        </nav>

        <div className="hidden xl:block">{actions(false)}</div>

        <button
          ref={toggleRef}
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded border border-control text-ink hover:bg-primary-soft xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      {open ? (
        <div id="mobile-menu" className="border-t border-line xl:hidden">
          <div className="mx-auto w-full max-w-page px-4 py-3 sm:px-6">
            <nav aria-label="Main mobile">{NAV.map((item) => navLink(item.href, item.label, true))}</nav>
            <div className="mt-3 border-t border-line pt-4">{actions(true)}</div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
