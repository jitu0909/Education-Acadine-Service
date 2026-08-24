"use client";

import { AnimatedIcon, type IconMotion, type IconTone } from "@/components/ui/AnimatedIcon";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: IconTone;
  motion?: IconMotion;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon = Inbox,
  tone = "slate",
  motion = "float",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-slate-50/80 px-6 py-12 text-center",
        className
      )}
    >
      <AnimatedIcon icon={icon} tone={tone} motion={motion} size="lg" variant="soft" />
      <p className="mt-4 text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}
