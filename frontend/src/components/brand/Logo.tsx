import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}

const sizes = {
  sm: { box: "h-8 w-8", name: "text-sm", tag: "text-[10px]" },
  md: { box: "h-10 w-10", name: "text-lg", tag: "text-xs" },
  lg: { box: "h-12 w-12", name: "text-2xl", tag: "text-sm" },
};

export function Logo({
  size = "md",
  variant = "dark",
  showTagline = false,
  className,
}: LogoProps) {
  const s = sizes[size];
  const isLight = variant === "light";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className={cn("flex shrink-0 items-center justify-center rounded-lg bg-primary text-white", s.box)}>
        <svg viewBox="0 0 24 24" className="h-[55%] w-[55%]" fill="none" aria-hidden>
          <path
            d="M12 3L4 8v8l8 5 8-5V8l-8-5z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 12l8-4M12 12L4 8M12 12v9" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            "font-display font-bold leading-none tracking-tight",
            s.name,
            isLight ? "text-white" : "text-foreground"
          )}
        >
          {BRAND.name}
        </p>
        {showTagline && (
          <p
            className={cn(
              "mt-1 font-medium",
              s.tag,
              isLight ? "text-blue-100" : "text-muted-foreground"
            )}
          >
            {BRAND.tagline}
          </p>
        )}
      </div>
    </div>
  );
}
