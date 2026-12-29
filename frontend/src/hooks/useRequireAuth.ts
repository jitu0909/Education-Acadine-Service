"use client";

import { useAuth } from "@/hooks/useAuth";
import { getDashboardPath } from "@/lib/utils";
import type { UserRole } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useRequireAuth(allowedRoles?: UserRole[]) {
  const { user, loading } = useAuth();
  const router = useRouter();
  // Callers pass inline role arrays; compare by value so this effect is stable across renders.
  const allowedKey = allowedRoles?.length ? allowedRoles.join("|") : "";
  const authorized =
    !!user && (!allowedKey || allowedKey.split("|").includes(user.role));

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      const fallback = window.setTimeout(() => {
        if (!window.location.pathname.startsWith("/login")) {
          window.location.replace("/login");
        }
      }, 1500);
      return () => window.clearTimeout(fallback);
    }
    if (allowedKey) {
      const roles = allowedKey.split("|") as UserRole[];
      if (!roles.includes(user.role)) {
        router.replace(getDashboardPath(user.role));
      }
    }
  }, [user, loading, router, allowedKey]);

  return { user, loading, authorized };
}
