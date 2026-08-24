"use client";

import { PanelCard } from "@/components/ui/PanelCard";
import { TopicBar } from "@/components/ui/TopicBar";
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
    <PanelCard hover={false}>
      <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      <div className="mt-4 space-y-3">
        {topics.map((t) => (
          <TopicBar
            key={t.topic}
            topic={t.topic}
            pct={Number(t.averagePercentage)}
            weak={t.weak}
            animated
          />
        ))}
      </div>
    </PanelCard>
  );
}
