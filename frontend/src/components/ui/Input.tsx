"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  /** Show the eye toggle on password fields (use for institute admin screens). */
  allowPasswordToggle?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, type, allowPasswordToggle = false, ...props }, ref) => {
    const reactId = React.useId();
    const inputId = id || (label ? `field-${reactId}` : undefined);
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === "password";
    const canTogglePassword = isPassword && allowPasswordToggle;
    const inputType = canTogglePassword && showPassword ? "text" : type;

    return (
      <div className="space-y-1.5">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {label}
          </label>
        )}
        <div className={cn("relative", canTogglePassword && "flex items-center")}>
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={cn(
              "flex h-11 w-full rounded-lg border border-input bg-white px-4 py-2 text-base transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:text-sm",
              canTogglePassword && "pr-11",
              error && "border-destructive focus-visible:ring-destructive",
              className
            )}
            {...props}
          />
          {canTogglePassword && (
            <button
              type="button"
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
