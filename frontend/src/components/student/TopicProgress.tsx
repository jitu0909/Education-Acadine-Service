"use client";

import { cn } from "@/lib/utils";
import type { TopicPerformance } from "@/types";

export function TopicProgressList({
  topics,
  title = "Topics to strengthen",
  hint = "Below 60% — focus here before the next test",
}: {
  topics: TopicPerformance[];
  title?: string;
  hint?: string;
}) {
  if (topics.length === 0) return null;

  return (
    <div className="bento-card">
      <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <div className="mt-4 space-y-4">
        {topics.map((t) => {
          const pct = Number(t.averagePercentage);
          return (
            <div key={t.topic} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-foreground">{t.topic}</span>
                <span className={t.weak ? "font-semibold text-amber-600" : "font-semibold text-emerald-600"}>
                  {pct.toFixed(0)}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    t.weak ? "bg-amber-500" : "bg-primary"
                  )}
                  style={{ width: `${Math.min(pct, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
