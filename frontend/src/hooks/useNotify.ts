"use client";

import { useToast, type ToastVariant } from "@/hooks/useToast";

export function useNotify() {
  const { toast } = useToast();

  const notify = (variant: ToastVariant, title: string, description?: string) => {
    toast({ variant, title, description });
  };

  return {
    success: (title: string, description?: string) => notify("success", title, description),
    error: (title: string, description?: string) => notify("error", title, description),
    warning: (title: string, description?: string) => notify("warning", title, description),
    info: (title: string, description?: string) => notify("info", title, description),
  };
}
