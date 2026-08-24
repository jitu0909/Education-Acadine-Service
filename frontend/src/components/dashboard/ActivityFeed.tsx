"use client";

import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelCard } from "@/components/ui/PanelCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { api } from "@/services/api";
import type { AppNotification } from "@/types";
import { Bell, CalendarCheck, ClipboardList, Wallet } from "lucide-react";
import { useEffect, useState } from "react";

function iconForType(type: string) {
  const t = type.toUpperCase();
  if (t.includes("ATTENDANCE") || t.includes("ABSENT")) return CalendarCheck;
  if (t.includes("FEE")) return Wallet;
  if (t.includes("EXAM") || t.includes("RESULT") || t.includes("TEST")) return ClipboardList;
  return Bell;
}

function toneForType(type: string): "emerald" | "amber" | "sky" | "cyan" {
  const t = type.toUpperCase();
  if (t.includes("ATTENDANCE") || t.includes("ABSENT")) return "emerald";
  if (t.includes("FEE")) return "amber";
  if (t.includes("EXAM") || t.includes("RESULT") || t.includes("TEST")) return "sky";
  return "cyan";
}

function formatWhen(createdAt?: string) {
  if (!createdAt) return "Recently";
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "Recently";

  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
}

export function ActivityFeed({ title = "Recent activity" }: { title?: string }) {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getNotifications()
      .then((data) => setItems(data.slice(0, 6)))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PanelCard hover={false}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold">{title}</h3>
        {!loading && items.length > 0 && (
          <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
            Live feed
          </span>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {loading &&
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-3 rounded-xl border border-border px-3 py-2.5">
              <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-[60%]" />
                <Skeleton className="h-2.5 w-full" />
              </div>
            </div>
          ))}

        {!loading && items.length === 0 && (
          <EmptyState
            title="No activity yet"
            description="Attendance alerts, test results, and notices will show up here."
            icon={Bell}
            tone="sky"
            motion="float"
            className="py-8"
          />
        )}

        {!loading &&
          items.map((item, i) => {
            const Icon = iconForType(item.type);
            const tone = toneForType(item.type);
            return (
              <div
                key={item.id}
                className={`activity-item flex gap-3 rounded-xl border border-border px-3 py-2.5 transition-colors hover:bg-slate-50/80 ${
                  !item.read ? "border-l-[3px] border-l-primary bg-sky-50/40" : ""
                }`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <AnimatedIcon icon={Icon} tone={tone} motion="pulse" size="sm" variant="soft" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <span className="shrink-0 text-[10px] text-muted-foreground">
                      {formatWhen(item.createdAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{item.message}</p>
                </div>
              </div>
            );
          })}
      </div>
    </PanelCard>
  );
}
