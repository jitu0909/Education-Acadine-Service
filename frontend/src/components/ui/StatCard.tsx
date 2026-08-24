"use client";

import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { STAT_THEME_MOTION, STAT_THEME_TO_TONE } from "@/lib/ui-theme";
import { parseNumericValue, useCountUp } from "@/hooks/useCountUp";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

const themes = {
  blue: { accent: "border-l-sky-600" },
  indigo: { accent: "border-l-cyan-500" },
  emerald: { accent: "border-l-emerald-500" },
  amber: { accent: "border-l-amber-500" },
  violet: { accent: "border-l-violet-500" },
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  hint?: string;
  theme?: keyof typeof themes;
  className?: string;
  children?: ReactNode;
  animate?: boolean;
  delay?: number;
  trend?: { label: string; positive?: boolean };
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  theme = "blue",
  className,
  children,
  animate = true,
  delay = 0,
  trend,
}: StatCardProps) {
  const t = themes[theme];
  const [mounted, setMounted] = useState(false);
  const parsed = parseNumericValue(value);
  const shouldAnimate = animate && parsed !== null;
  const animatedValue = useCountUp(parsed?.number ?? 0, mounted && shouldAnimate);
  const tone = STAT_THEME_TO_TONE[theme] ?? "sky";
  const motion = STAT_THEME_MOTION[Object.keys(themes).indexOf(theme)] ?? "float";

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);

  const displayValue =
    shouldAnimate && parsed ? `${parsed.prefix}${animatedValue}${parsed.suffix}` : value;

  return (
    <div
      className={cn("stat-card stat-card-enter", t.accent, className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums tracking-tight text-foreground sm:text-3xl">
            {displayValue}
          </p>
          {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
          {trend && (
            <p
              className={cn(
                "mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                trend.positive ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              )}
            >
              {trend.positive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {trend.label}
            </p>
          )}
        </div>
        {Icon && (
          <AnimatedIcon icon={Icon} tone={tone} motion={motion} size="md" variant="soft" />
        )}
      </div>
      {children}
    </div>
  );
}
