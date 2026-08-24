"use client";

import { LOGO_COLORS, LOGO_MARK_PATHS } from "@/components/brand/logo-paths";
import { cn } from "@/lib/utils";
import { useId } from "react";

interface LogoMarkProps {
  className?: string;
  variant?: "color" | "light" | "mono";
  glow?: boolean;
}

/**
 * EDVANTA icon — italic V monogram + sparkles (matches wordmark hero letter).
 */
export function LogoMark({ className, variant = "color", glow = false }: LogoMarkProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `${uid}-bg`;
  const shineId = `${uid}-shine`;

  const isLight = variant === "light";
  const isMono = variant === "mono";
  const ink = isMono ? "currentColor" : "white";
  const sparkleFill = isMono
    ? "currentColor"
    : isLight
      ? LOGO_COLORS.primary
      : LOGO_COLORS.accent;

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "shrink-0",
        glow && "drop-shadow-[0_4px_16px_rgba(14,165,233,0.4)]",
        className
      )}
      aria-hidden
    >
      {!isMono && (
        <defs>
          <linearGradient id={bgId} x1="10" y1="8" x2="40" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor={isLight ? "#E0F2FE" : LOGO_COLORS.deep} />
            <stop offset="0.5" stopColor={isLight ? "#38BDF8" : LOGO_COLORS.primary} />
            <stop offset="1" stopColor={isLight ? "#22D3EE" : LOGO_COLORS.accent} />
          </linearGradient>
          <linearGradient id={shineId} x1="24" y1="8" x2="24" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="white" stopOpacity="0.35" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}

      <rect
        width="48"
        height="48"
        rx="12"
        fill={isMono ? "currentColor" : `url(#${bgId})`}
      />
      {!isMono && <rect width="48" height="48" rx="12" fill={`url(#${shineId})`} />}

      <g transform="translate(0 1)">
        <path
          d={LOGO_MARK_PATHS.vStemLeft}
          stroke={ink}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={LOGO_MARK_PATHS.vStemRight}
          stroke={ink}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d={LOGO_MARK_PATHS.starMain} fill={sparkleFill} opacity={0.95} />
        <path d={LOGO_MARK_PATHS.starMid} fill={sparkleFill} opacity={0.85} />
        <path d={LOGO_MARK_PATHS.starSmall} fill={sparkleFill} opacity={0.75} />
      </g>
    </svg>
  );
}
