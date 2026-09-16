"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Clears Radix dialog scroll-lock leftovers that can block clicks after navigation. */
export function RouteEffects() {
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.removeProperty("pointer-events");
    document.body.style.removeProperty("overflow");
    document.body.removeAttribute("data-scroll-locked");
  }, [pathname]);

  return null;
}
