import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("skeleton-shimmer rounded-md bg-slate-200/80", className)} aria-hidden />;
}

export function SkeletonStatCard({ className }: SkeletonProps) {
  return (
    <div className={cn("stat-card", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-2.5 w-32" />
        </div>
        <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
      </div>
    </div>
  );
}

export function SkeletonBentoCard({ lines = 4, className }: SkeletonProps & { lines?: number }) {
  return (
    <div className={cn("bento-card space-y-3", className)}>
      <Skeleton className="h-5 w-40" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className="h-11 w-full rounded-lg" />
      ))}
    </div>
  );
}

export function DashboardSkeleton({ statCount = 4 }: { statCount?: number }) {
  return (
    <div className="animate-in fade-in duration-300">
      <div
        className={cn(
          "grid gap-4 sm:grid-cols-2",
          statCount === 5 && "xl:grid-cols-5",
          statCount === 4 && "xl:grid-cols-4",
          statCount === 3 && "xl:grid-cols-3"
        )}
      >
        {Array.from({ length: statCount }).map((_, i) => (
          <SkeletonStatCard key={i} />
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <SkeletonBentoCard lines={6} className="lg:col-span-2" />
        <SkeletonBentoCard lines={5} />
      </div>
    </div>
  );
}
