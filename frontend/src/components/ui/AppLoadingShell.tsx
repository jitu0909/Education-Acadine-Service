"use client";

import { Logo } from "@/components/brand/Logo";
import { SkeletonBentoCard, SkeletonStatCard } from "@/components/ui/Skeleton";
import { useEffect, useState } from "react";

export function AppLoadingShell({ statCount = 4 }: { statCount?: number }) {
  return (
    <div className="min-h-[100dvh] bg-[hsl(var(--canvas))]">
      <div className="border-b border-border border-t-[3px] border-t-primary bg-white">
        <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
          <Logo size="sm" href="/app" showIcon />
          <div className="space-y-1.5">
            <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
            <div className="h-2 w-40 animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      </div>
      <div className="page-shell px-3 py-4 sm:px-5 sm:py-5">
        <div
          className={`grid gap-4 sm:grid-cols-2 ${
            statCount === 5 ? "xl:grid-cols-5" : statCount === 3 ? "xl:grid-cols-3" : "xl:grid-cols-4"
          }`}
        >
          {Array.from({ length: statCount }).map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <SkeletonBentoCard lines={6} className="lg:col-span-2" />
          <SkeletonBentoCard lines={4} />
        </div>
      </div>
    </div>
  );
}

export function AuthLoadingScreen() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[hsl(var(--canvas))]">
      <div className="mx-auto max-w-sm px-6 text-center">
        <Logo size="md" className="mx-auto" href="/" showIcon glow />
        <p className="mt-4 text-sm font-medium text-muted-foreground">Loading your portal…</p>
        {slow && (
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            The server may be waking up. This can take up to a minute on the free hosting tier —
            please keep this tab open.
          </p>
        )}
        <div className="mx-auto mt-3 h-1 w-24 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
