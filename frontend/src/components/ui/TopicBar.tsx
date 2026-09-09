"use client";

import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";

interface TopicBarProps {
  topic: string;
  pct: number;
  weak?: boolean;
  attemptCount?: number;
  animated?: boolean;
  showWeakHint?: boolean;
  className?: string;
}

export function TopicBar({
  topic,
  pct,
  weak = false,
  attemptCount,
  animated = true,
  showWeakHint = true,
  className,
}: TopicBarProps) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (!animated) {
      setWidth(Math.min(pct, 100));
      return;
    }
    const timer = window.setTimeout(() => setWidth(Math.min(pct, 100)), 120);
    return () => window.clearTimeout(timer);
  }, [animated, pct]);

  return (
    <div className={cn("rounded-xl border border-border bg-slate-50/80 p-3", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-foreground">{topic}</p>
          {attemptCount != null && (
            <p className="text-[11px] text-muted-foreground">{attemptCount} attempt(s)</p>
          )}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-xs font-bold",
            weak ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
          )}
        >
          {pct}%
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-700 ease-out",
            weak ? "bg-amber-500" : "bg-emerald-500"
          )}
          style={{ width: `${width}%` }}
        />
      </div>
      {weak && showWeakHint && (
        <p className="mt-2 flex items-center gap-1 text-[11px] text-amber-700">
          <AlertTriangle className="h-3 w-3" />
          Needs revision before next test
        </p>
      )}
    </div>
  );
}
