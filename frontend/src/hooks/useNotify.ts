"use client";

import { useToast } from "@/hooks/useToast";
import { useMemo } from "react";

export function useNotify() {
  const { toast } = useToast();

  return useMemo(
    () => ({
      success: (title: string, description?: string) =>
        toast({ variant: "success", title, description }),
      error: (title: string, description?: string) =>
        toast({ variant: "error", title, description }),
      warning: (title: string, description?: string) =>
        toast({ variant: "warning", title, description }),
      info: (title: string, description?: string) =>
        toast({ variant: "info", title, description }),
    }),
    [toast]
  );
}
