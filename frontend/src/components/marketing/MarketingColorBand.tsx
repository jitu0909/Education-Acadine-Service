"use client";

import { getTheme, type MarketingBandTheme } from "@/lib/marketing-themes";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

function WaveDivider({ fill, flip }: { fill: string; flip?: boolean }) {
  return (
    <div
      className={cn("pointer-events-none relative -mb-px w-full leading-[0]", flip && "rotate-180")}
      aria-hidden
    >
      <svg
        viewBox="0 0 1440 88"
        preserveAspectRatio="none"
        className="block h-10 w-full md:h-14"
      >
        <path
          fill={fill}
          d="M0,48 C240,88 480,8 720,48 C960,88 1200,8 1440,48 L1440,0 L0,0 Z"
        />
      </svg>
    </div>
  );
}

interface MarketingColorBandProps {
  theme: MarketingBandTheme;
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  waveTop?: MarketingBandTheme;
  waveBottom?: MarketingBandTheme;
  id?: string;
  noPadding?: boolean;
}

export function MarketingColorBand({
  theme,
  children,
  className,
  innerClassName,
  waveTop,
  waveBottom,
  id,
  noPadding,
}: MarketingColorBandProps) {
  const t = getTheme(theme);
  const topFill = waveTop ? getTheme(waveTop).bgBottom : undefined;
  const bottomFill = waveBottom ? getTheme(waveBottom).bgTop : undefined;

  return (
    <section id={id} className={cn("relative overflow-hidden", t.section, className)}>
      {waveTop && topFill && <WaveDivider fill={topFill} flip />}

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div
          className={cn(
            "animate-drift absolute -left-24 top-10 h-80 w-80 rounded-full blur-3xl",
            t.blobA
          )}
        />
        <div
          className={cn(
            "animate-drift-reverse absolute -right-20 bottom-0 h-72 w-72 rounded-full blur-3xl",
            t.blobB
          )}
        />
      </div>

      <div
        className={cn(
          "marketing-section relative",
          !noPadding && "py-16 md:py-20",
          innerClassName
        )}
      >
        {children}
      </div>

      {waveBottom && bottomFill && <WaveDivider fill={bottomFill} />}
    </section>
  );
}

export function MarketingThemeText({
  theme,
  children,
  className,
  as: Tag = "div",
}: {
  theme: MarketingBandTheme;
  children: ReactNode;
  className?: string;
  as?: "div" | "span" | "p" | "h2" | "h3";
}) {
  const t = getTheme(theme);
  return <Tag className={cn(t.text, className)}>{children}</Tag>;
}

export function MarketingKicker({
  theme,
  children,
  className,
}: {
  theme: MarketingBandTheme;
  children: ReactNode;
  className?: string;
}) {
  const t = getTheme(theme);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide",
        t.kicker,
        className
      )}
    >
      {children}
    </span>
  );
}

export function MarketingMuted({
  theme,
  children,
  className,
}: {
  theme: MarketingBandTheme;
  children: ReactNode;
  className?: string;
}) {
  const t = getTheme(theme);
  return <p className={cn(t.muted, className)}>{children}</p>;
}

export function marketingCardClass(theme: MarketingBandTheme) {
  return getTheme(theme).card;
}
