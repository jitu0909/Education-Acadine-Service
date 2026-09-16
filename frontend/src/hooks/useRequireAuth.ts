"use client";

import { useAuth } from "@/hooks/useAuth";
import { getDashboardPath } from "@/lib/utils";
import type { UserRole } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function useRequireAuth(allowedRoles?: UserRole[]) {
  const { user, loading } = useAuth();
  const router = useRouter();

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
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, loading, router, allowedRoles]);

  return { user, loading };
}
