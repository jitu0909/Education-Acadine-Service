"use client";

import { cn } from "@/lib/utils";

interface SparkleClusterProps {
  className?: string;
  variant?: "light" | "dark";
}

/** Three-star sparkle cluster — innovation accent in EDVANTA sky/cyan palette */
export function SparkleCluster({ className, variant = "dark" }: SparkleClusterProps) {
  const fill = variant === "light" ? "#E0F2FE" : "#22D3EE";
  const fillMid = variant === "light" ? "#7DD3FC" : "#0EA5E9";
  const fillSmall = variant === "light" ? "#BAE6FD" : "#38BDF8";

  return (
    <svg
      viewBox="0 0 28 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("pointer-events-none", className)}
      aria-hidden
    >
      <path d="M10 4L10.9 7.2L14 8L10.9 8.8L10 12L9.1 8.8L6 8L9.1 7.2Z" fill={fill} />
      <path
        d="M18 2L18.5 3.8L20.3 4.2L18.5 4.6L18 6.4L17.5 4.6L15.7 4.2L17.5 3.8Z"
        fill={fillMid}
        opacity="0.9"
      />
      <path
        d="M22 6L22.3 7L23.2 7.2L22.3 7.4L22 8.4L21.7 7.4L20.8 7.2L21.7 7Z"
        fill={fillSmall}
        opacity="0.85"
      />
    </svg>
  );
}

interface LogoWordmarkProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}

const sizes = {
  xs: { text: "text-[15px]", vScale: "text-[17px]", tag: "text-[9px]", spark: "h-3 w-5 -top-2.5" },
  sm: { text: "text-base", vScale: "text-lg", tag: "text-[10px]", spark: "h-3.5 w-6 -top-3" },
  md: { text: "text-xl", vScale: "text-[1.35rem]", tag: "text-xs", spark: "h-4 w-7 -top-3.5" },
  lg: { text: "text-2xl", vScale: "text-[1.65rem]", tag: "text-sm", spark: "h-4 w-8 -top-4" },
  xl: { text: "text-[1.85rem]", vScale: "text-[2rem]", tag: "text-sm", spark: "h-5 w-9 -top-4" },
};

/**
 * EDVANTA wordmark — clean sans + hero gradient V + sparkle cluster.
 * Single-letter accent pattern (Acadine-style) with EDVANTA sky/cyan identity.
 */
export function LogoWordmark({
  size = "md",
  variant = "dark",
  showTagline = false,
  className,
}: LogoWordmarkProps) {
  const s = sizes[size];
  const isLight = variant === "light";
  const bodyClass = isLight ? "text-white" : "text-slate-900";

  return (
    <div className={cn("min-w-0 select-none", className)}>
      <div
        className={cn(
          "flex items-baseline font-display font-bold leading-none tracking-[-0.02em]",
          s.text,
          bodyClass
        )}
      >
        <span>ED</span>
        <span className="relative mx-[0.5px] inline-flex items-baseline">
          <SparkleCluster
            variant={variant}
            className={cn("absolute left-1/2 -translate-x-1/2", s.spark)}
          />
          <span
            className={cn(
              "relative inline-block -skew-x-[10deg] font-extrabold",
              s.vScale,
              isLight
                ? "bg-gradient-to-b from-sky-200 via-cyan-300 to-teal-300 bg-clip-text text-transparent"
                : "bg-gradient-to-b from-sky-500 via-cyan-500 to-teal-400 bg-clip-text text-transparent"
            )}
          >
            V
          </span>
        </span>
        <span>ANTA</span>
      </div>

      {showTagline && (
        <p
          className={cn(
            "mt-2 font-medium leading-snug tracking-normal",
            s.tag,
            isLight ? "text-sky-100/85" : "text-muted-foreground"
          )}
        >
          Your institute operating system
        </p>
      )}
    </div>
  );
}
