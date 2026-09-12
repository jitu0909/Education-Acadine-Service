"use client";

import { AnimatedIcon, type IconMotion, type IconTone } from "@/components/ui/AnimatedIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { PAGE_ICONS, type PageIconKey } from "@/lib/ui-theme";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

export { Badge };

export function PageHeader({
  title,
  description,
  action,
  icon,
  iconKey,
  tone = "sky",
  motion = "float",
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: LucideIcon;
  iconKey?: PageIconKey;
  tone?: IconTone;
  motion?: IconMotion;
}) {
  const pageIcon = iconKey ? PAGE_ICONS[iconKey] : null;
  const resolvedIcon = icon ?? pageIcon?.icon;
  const resolvedTone = pageIcon?.tone ?? tone;
  const resolvedMotion = pageIcon?.motion ?? motion;

  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
      <div className="flex min-w-0 items-start gap-3">
        {resolvedIcon && (
          <AnimatedIcon
            icon={resolvedIcon}
            tone={resolvedTone}
            motion={resolvedMotion}
            size="md"
            variant="ring"
            className="hidden shrink-0 sm:flex"
          />
        )}
        <div className="min-w-0">
          <h2 className="hidden font-display text-lg font-bold tracking-tight text-foreground md:block md:text-xl">
            {title}
          </h2>
          {description && (
            <p className="text-sm text-muted-foreground md:mt-1">{description}</p>
          )}
        </div>
      </div>
      {action && (
        <div className="w-full shrink-0 sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{action}</div>
      )}
    </div>
  );
}

export function Table({
  headers,
  children,
  emptyMessage = "No records found",
  emptyDescription,
  emptyIcon,
  emptyTone = "slate",
  isEmpty,
}: {
  headers: string[];
  children: ReactNode;
  emptyMessage?: string;
  emptyDescription?: string;
  emptyIcon?: LucideIcon;
  emptyTone?: IconTone;
  isEmpty?: boolean;
}) {
  if (isEmpty) {
    return (
      <EmptyState
        title={emptyMessage}
        description={emptyDescription}
        icon={emptyIcon}
        tone={emptyTone}
      />
    );
  }

  return (
    <div className="surface-float overflow-hidden rounded-2xl">
      <div className="table-scroll-wrap">
        <table className="w-full min-w-[360px] text-sm sm:min-w-[480px]">
          <thead>
            <tr className="border-b border-border bg-slate-50">
              {headers.map((h) => (
                <th
                  key={h}
                  className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:px-5 sm:py-3 sm:text-[11px]"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-white">{children}</tbody>
        </table>
      </div>
      {headers.length > 2 && (
        <p className="table-scroll-hint">Swipe sideways to see more columns</p>
      )}
    </div>
  );
}

export function TableRow({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLTableRowElement>;
}) {
  return (
    <tr className={cn("transition-colors hover:bg-sky-50/40", className)} onClick={onClick}>
      {children}
    </tr>
  );
}

export function TableCell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <td className={cn("px-3 py-3 text-[13px] sm:px-5 sm:py-3.5", className)}>{children}</td>
  );
}

export function TableActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-2">{children}</div>;
}

export function tableActionClass(variant: "primary" | "danger" = "primary") {
  return cn(
    "inline-flex min-h-[36px] items-center rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-foreground transition-all hover:border-primary/25 hover:bg-sky-50/60",
    variant === "danger" && "text-red-600 hover:border-red-200 hover:bg-red-50"
  );
}
