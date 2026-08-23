import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { type ReactNode } from "react";

export { Badge };

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="w-full shrink-0 sm:w-auto [&>*]:w-full sm:[&>*]:w-auto">{action}</div>}
    </div>
  );
}

export function Table({
  headers,
  children,
  emptyMessage = "No records found",
  isEmpty,
}: {
  headers: string[];
  children: ReactNode;
  emptyMessage?: string;
  isEmpty?: boolean;
}) {
  return (
    <div className="surface-float overflow-hidden">
      <div className="table-scroll-wrap">
        <table className="w-full min-w-[480px] text-sm">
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
          <tbody className="divide-y divide-border bg-white">
            {isEmpty ? (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-3 py-10 text-center text-muted-foreground sm:px-5 sm:py-12"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
      {!isEmpty && headers.length > 2 && (
        <p className="table-scroll-hint">Swipe sideways to see more columns</p>
      )}
    </div>
  );
}

export function TableRow({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <tr
      className={cn(
        "transition-colors hover:bg-slate-50",
        onClick && "cursor-pointer"
      )}
      onClick={onClick}
    >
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
    <td className={cn("px-3 py-3 text-[13px] text-foreground sm:px-5 sm:py-3.5", className)}>
      {children}
    </td>
  );
}

export function TableActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-1">{children}</div>;
}

export function tableActionClass(variant: "default" | "primary" | "danger" = "default") {
  return cn(
    "rounded-lg p-2.5 transition-all duration-150",
    variant === "default" && "text-muted-foreground hover:bg-white hover:text-foreground hover:shadow-sm",
    variant === "primary" && "text-indigo-600 hover:bg-indigo-50 hover:shadow-sm",
    variant === "danger" && "text-muted-foreground hover:bg-red-50 hover:text-destructive hover:shadow-sm"
  );
}
