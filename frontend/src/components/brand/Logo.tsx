import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}

const sizes = {
  sm: { box: "h-8 w-8 text-sm", name: "text-sm", tag: "text-[10px]" },
  md: { box: "h-10 w-10 text-base", name: "text-lg", tag: "text-xs" },
  lg: { box: "h-12 w-12 text-lg", name: "text-2xl", tag: "text-sm" },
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
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-sky-700 to-cyan-600 font-display font-bold text-white shadow-sm",
          s.box
        )}
        aria-hidden
      >
        E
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
              isLight ? "text-sky-100" : "text-muted-foreground"
            )}
          >
            {BRAND.tagline}
          </p>
        )}
      </div>
    </div>
  );
}
