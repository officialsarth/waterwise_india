"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/context/auth";

/** Sends signed out visitors to sign in, then back here. Returns the auth status. */
export function useRequireAuth() {
  const { status } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();

  useEffect(() => {
    if (status === "anon") {
      const target = query ? `${pathname}?${query}` : pathname;
      router.replace(`/sign-in?next=${encodeURIComponent(target)}`);
    }
  }, [status, pathname, query, router]);

  return status;
}
