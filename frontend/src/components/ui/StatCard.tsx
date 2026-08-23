import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const themes = {
  blue: { bg: "bg-blue-50", icon: "bg-blue-600 text-white" },
  indigo: { bg: "bg-sky-50", icon: "bg-sky-500 text-white" },
  emerald: { bg: "bg-emerald-50", icon: "bg-emerald-500 text-white" },
  amber: { bg: "bg-amber-50", icon: "bg-amber-500 text-white" },
  violet: { bg: "bg-slate-50", icon: "bg-slate-600 text-white" },
} as const;

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  hint?: string;
  theme?: keyof typeof themes;
  className?: string;
  children?: ReactNode;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  theme = "blue",
  className,
  children,
}: StatCardProps) {
  const t = themes[theme];

  return (
    <div className={cn("stat-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
        </div>
        {Icon && (
          <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", t.icon)}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
