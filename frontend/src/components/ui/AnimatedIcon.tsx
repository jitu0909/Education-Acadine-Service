"use client";

import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export type IconTone = "sky" | "cyan" | "emerald" | "amber" | "violet" | "rose" | "slate";
export type IconMotion = "float" | "pulse" | "bounce" | "wiggle" | "spin-slow" | "none";

const toneStyles: Record<IconTone, { box: string; ring: string; icon: string }> = {
  sky: {
    box: "from-sky-500 to-sky-600 shadow-sky-200/60",
    ring: "border-sky-200 bg-sky-50/80",
    icon: "text-sky-700",
  },
  cyan: {
    box: "from-cyan-500 to-cyan-600 shadow-cyan-200/60",
    ring: "border-cyan-200 bg-cyan-50/80",
    icon: "text-cyan-700",
  },
  emerald: {
    box: "from-emerald-500 to-emerald-600 shadow-emerald-200/60",
    ring: "border-emerald-200 bg-emerald-50/80",
    icon: "text-emerald-700",
  },
  amber: {
    box: "from-amber-400 to-amber-500 shadow-amber-200/60",
    ring: "border-amber-200 bg-amber-50/80",
    icon: "text-amber-700",
  },
  violet: {
    box: "from-violet-500 to-violet-600 shadow-violet-200/60",
    ring: "border-violet-200 bg-violet-50/80",
    icon: "text-violet-700",
  },
  rose: {
    box: "from-rose-500 to-rose-600 shadow-rose-200/60",
    ring: "border-rose-200 bg-rose-50/80",
    icon: "text-rose-700",
  },
  slate: {
    box: "from-slate-600 to-slate-700 shadow-slate-200/60",
    ring: "border-slate-200 bg-slate-50/80",
    icon: "text-slate-700",
  },
};

const motionClass: Record<IconMotion, string> = {
  float: "animate-float",
  pulse: "animate-icon-pulse",
  bounce: "animate-icon-bounce",
  wiggle: "animate-icon-wiggle",
  "spin-slow": "animate-spin-slow",
  none: "",
};

const sizeClass = {
  sm: { wrap: "h-10 w-10", icon: "h-4 w-4", ring: "h-14 w-14" },
  md: { wrap: "h-12 w-12", icon: "h-5 w-5", ring: "h-16 w-16" },
  lg: { wrap: "h-14 w-14", icon: "h-6 w-6", ring: "h-[4.5rem] w-[4.5rem]" },
  xl: { wrap: "h-16 w-16", icon: "h-7 w-7", ring: "h-20 w-20" },
};

interface AnimatedIconProps {
  icon: LucideIcon;
  tone?: IconTone;
  motion?: IconMotion;
  size?: keyof typeof sizeClass;
  variant?: "solid" | "soft" | "ring";
  className?: string;
  label?: string;
}

export function AnimatedIcon({
  icon: Icon,
  tone = "sky",
  motion = "float",
  size = "md",
  variant = "solid",
  className,
  label,
}: AnimatedIconProps) {
  const t = toneStyles[tone];
  const s = sizeClass[size];

  if (variant === "ring") {
    return (
      <div className={cn("relative inline-flex", className)} title={label}>
        <span
          className={cn(
            "absolute inset-0 m-auto rounded-full border-2 animate-icon-ring",
            s.ring,
            t.ring
          )}
          aria-hidden
        />
        <span
          className={cn(
            "relative inline-flex items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
            s.wrap,
            t.box,
            motionClass[motion]
          )}
        >
          <Icon className={s.icon} strokeWidth={2.2} />
        </span>
      </div>
    );
  }

  if (variant === "soft") {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-2xl border shadow-sm",
          s.wrap,
          t.ring,
          motionClass[motion],
          className
        )}
        title={label}
      >
        <Icon className={cn(s.icon, t.icon)} strokeWidth={2.2} />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-lg",
        s.wrap,
        t.box,
        motionClass[motion],
        className
      )}
      title={label}
    >
      <Icon className={s.icon} strokeWidth={2.2} />
    </span>
  );
}
