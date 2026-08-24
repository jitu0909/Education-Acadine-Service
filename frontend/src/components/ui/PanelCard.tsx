import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface PanelCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "sm" | "md";
}

export function PanelCard({
  children,
  className,
  hover = true,
  padding = "md",
}: PanelCardProps) {
  return (
    <div
      className={cn(
        "panel-card",
        padding === "sm" ? "p-4" : "p-4 sm:p-6",
        hover && "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-float",
        className
      )}
    >
      {children}
    </div>
  );
}
