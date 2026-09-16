"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AlertTriangle, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type ConfirmTone = "default" | "danger";

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  /** When set, user must type this exact value to enable confirm. */
  confirmText?: string;
  confirmTextLabel?: string;
}

interface ConfirmState extends ConfirmOptions {
  open: boolean;
  typedValue: string;
}

interface ConfirmContextValue {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

const defaultState: ConfirmState = {
  open: false,
  title: "",
  description: "",
  confirmLabel: "Confirm",
  cancelLabel: "Cancel",
  tone: "default",
  confirmText: undefined,
  confirmTextLabel: undefined,
  typedValue: "",
};

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfirmState>(defaultState);
  const resolverRef = useRef<((value: boolean) => void) | null>(null);

  const close = useCallback((result: boolean) => {
    setState(defaultState);
    resolverRef.current?.(result);
    resolverRef.current = null;
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setState({
        open: true,
        title: options.title,
        description: options.description,
        confirmLabel: options.confirmLabel ?? "Confirm",
        cancelLabel: options.cancelLabel ?? "Cancel",
        tone: options.tone ?? "default",
        confirmText: options.confirmText,
        confirmTextLabel: options.confirmTextLabel,
        typedValue: "",
      });
    });
  }, []);

  const value = useMemo(() => ({ confirm }), [confirm]);

  const needsTyping = !!state.confirmText;
  const typingOk = !needsTyping || state.typedValue === state.confirmText;

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      {state.open ? (
        <DialogPrimitive.Root
          open
          onOpenChange={(open) => {
            if (!open) close(false);
          }}
        >
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-[200] bg-[hsl(var(--sidebar-bg))]/55 backdrop-blur-md" />
            <DialogPrimitive.Content
            className={cn(
              "fixed z-[201] w-[min(calc(100vw-2rem),28rem)] rounded-2xl border border-border bg-white p-0 shadow-xl",
              "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            )}
          >
            <div className="border-b border-border bg-slate-50 px-5 py-4">
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    state.tone === "danger" ? "bg-red-100 text-red-600" : "bg-sky-100 text-sky-700"
                  )}
                >
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <DialogPrimitive.Title className="font-display text-base font-bold text-foreground">
                    {state.title}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {state.description}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-white hover:text-foreground"
                  onClick={() => close(false)}
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>
            </div>

            {needsTyping && (
              <div className="px-5 pt-4">
                <Input
                  label={state.confirmTextLabel ?? `Type ${state.confirmText} to confirm`}
                  value={state.typedValue}
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, typedValue: e.target.value }))
                  }
                  placeholder={state.confirmText}
                  autoComplete="off"
                />
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => close(false)} className="w-full sm:w-auto">
                {state.cancelLabel}
              </Button>
              <Button
                variant={state.tone === "danger" ? "danger" : "primary"}
                disabled={!typingOk}
                onClick={() => close(true)}
                className="w-full sm:w-auto"
              >
                {state.confirmLabel}
              </Button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within ConfirmProvider");
  }
  return ctx;
}
