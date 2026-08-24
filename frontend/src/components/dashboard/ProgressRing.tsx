"use client";

import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface ProgressRingProps {
  value: number;
  size?: number;
  stroke?: number;
  label: string;
  sublabel?: string;
  color?: "emerald" | "sky" | "amber";
  className?: string;
}

const colors = {
  emerald: { stroke: "#10b981", bg: "text-emerald-600" },
  sky: { stroke: "#0ea5e9", bg: "text-sky-600" },
  amber: { stroke: "#f59e0b", bg: "text-amber-600" },
};

export function ProgressRing({
  value,
  size = 88,
  stroke = 8,
  label,
  sublabel,
  color = "emerald",
  className,
}: ProgressRingProps) {
  const [animated, setAnimated] = useState(0);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (animated / 100) * circumference;
  const palette = colors[color];

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimated(clamped), 80);
    return () => window.clearTimeout(timer);
  }, [clamped]);

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            className="text-slate-100"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn("font-display text-lg font-bold tabular-nums", palette.bg)}>
            {Math.round(animated)}%
          </span>
        </div>
      </div>
      <div>
        <p className="font-display text-sm font-bold text-foreground">{label}</p>
        {sublabel && <p className="mt-0.5 text-xs text-muted-foreground">{sublabel}</p>}
      </div>
    </div>
  );
}
