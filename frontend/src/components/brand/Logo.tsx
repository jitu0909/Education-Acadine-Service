import { LogoMark } from "@/components/brand/LogoMark";
import { LogoWordmark } from "@/components/brand/LogoWordmark";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface LogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "light" | "dark";
  showTagline?: boolean;
  /** Icon + wordmark for app shell / loading. Default is wordmark-only. */
  showIcon?: boolean;
  iconOnly?: boolean;
  href?: string;
  glow?: boolean;
  className?: string;
}

const markSizes = {
  xs: "h-7 w-7",
  sm: "h-8 w-8",
  md: "h-9 w-9",
  lg: "h-11 w-11",
  xl: "h-12 w-12",
};

export function Logo({
  size = "md",
  variant = "dark",
  showTagline = false,
  showIcon = false,
  iconOnly = false,
  href,
  glow = false,
  className,
}: LogoProps) {
  const markVariant = variant === "light" ? "light" : "color";

  const content = iconOnly ? (
    <LogoMark className={cn(markSizes[size], className)} variant={markVariant} glow={glow} />
  ) : (
    <div className={cn("flex min-w-0 items-center gap-2.5", !href && className)}>
      {showIcon && (
        <LogoMark className={markSizes[size]} variant={markVariant} glow={glow} />
      )}
      <LogoWordmark size={size} variant={variant} showTagline={showTagline} />
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn("inline-flex min-w-0 transition-opacity hover:opacity-90", className)}
        aria-label={`${BRAND.name} home`}
      >
        {content}
      </Link>
    );
  }

  return content;
}

export { LogoMark, LogoWordmark };
