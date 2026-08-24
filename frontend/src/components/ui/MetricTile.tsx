import { AnimatedIcon, type IconMotion, type IconTone } from "@/components/ui/AnimatedIcon";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

const tileStyles = {
  sky: "border-sky-100 bg-sky-50 text-sky-800",
  amber: "border-amber-100 bg-amber-50 text-amber-800",
  emerald: "border-emerald-100 bg-emerald-50 text-emerald-800",
  cyan: "border-cyan-100 bg-cyan-50 text-cyan-800",
  violet: "border-violet-100 bg-violet-50 text-violet-800",
  slate: "border-slate-200 bg-slate-50 text-slate-700",
} as const;

interface MetricTileProps {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: keyof typeof tileStyles;
  icon?: LucideIcon;
  iconMotion?: IconMotion;
  className?: string;
}

export function MetricTile({
  label,
  value,
  hint,
  tone = "sky",
  icon: Icon,
  iconMotion = "pulse",
  className,
}: MetricTileProps) {
  const iconTone: IconTone =
    tone === "sky" ? "sky" : tone === "emerald" ? "emerald" : tone === "amber" ? "amber" : "cyan";

  return (
    <div className={cn("rounded-2xl border p-4 shadow-sm", tileStyles[tone], className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-xs font-semibold uppercase opacity-90">{label}</p>
        {Icon && (
          <AnimatedIcon icon={Icon} tone={iconTone} motion={iconMotion} size="sm" variant="soft" />
        )}
      </div>
      <p className="mt-2 truncate font-display text-xl font-bold text-foreground sm:text-2xl">{value}</p>
      {hint && <p className="mt-1 line-clamp-2 text-sm font-medium opacity-90">{hint}</p>}
    </div>
  );
}
