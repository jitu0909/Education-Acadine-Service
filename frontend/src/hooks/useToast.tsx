"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (input: Omit<ToastItem, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const AUTO_DISMISS_MS = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: Omit<ToastItem, "id">) => {
      let id = "";
      setItems((prev) => {
        if (
          prev.some(
            (item) => item.title === input.title && item.description === input.description
          )
        ) {
          return prev;
        }
        id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        return [...prev.slice(-2), { ...input, id }];
      });
      if (id) {
        window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
      }
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport items={items} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

function ToastViewport({
  items,
  onDismiss,
}: {
  items: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  if (items.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-[250] flex w-[min(calc(100vw-2rem),24rem)] flex-col gap-2 sm:bottom-6"
      aria-live="polite"
      aria-relevant="additions"
    >
      {items.map((item) => (
        <ToastCard key={item.id} item={item} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

const variantStyles: Record<ToastVariant, string> = {
  success: "border-emerald-200/80 bg-white text-emerald-950 shadow-emerald-100/50",
  error: "border-red-200/80 bg-white text-red-950 shadow-red-100/50",
  info: "border-sky-200/80 bg-white text-sky-950 shadow-sky-100/50",
  warning: "border-amber-200/80 bg-white text-amber-950 shadow-amber-100/50",
};

const iconStyles: Record<ToastVariant, string> = {
  success: "bg-emerald-100 text-emerald-600",
  error: "bg-red-100 text-red-600",
  info: "bg-sky-100 text-sky-600",
  warning: "bg-amber-100 text-amber-600",
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  const className = "h-4 w-4";
  if (variant === "success") return <CheckCircle2 className={className} />;
  if (variant === "error") return <XCircle className={className} />;
  if (variant === "warning") return <AlertTriangle className={className} />;
  return <Info className={className} />;
}

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  return (
    <div
      className={cn(
        "toast-enter pointer-events-auto rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm",
        variantStyles[item.variant]
      )}
      role="status"
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
            iconStyles[item.variant]
          )}
        >
          <ToastIcon variant={item.variant} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-snug">{item.title}</p>
          {item.description && (
            <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onDismiss(item.id)}
          className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-slate-100 hover:text-foreground"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
