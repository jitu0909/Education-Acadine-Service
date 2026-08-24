"use client";

import { iconMap } from "@/components/layout/Sidebar";
import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { NAV_ICON_TONE } from "@/lib/ui-theme";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/types";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileBottomNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  if (items.length === 0) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,23,42,0.08)] md:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-0.5">
        {items.map((item) => {
          const Icon = iconMap[item.icon] || iconMap.dashboard;
          const isActive =
            pathname === item.href ||
            (item.href !== "/app" &&
              item.href !== "/super-admin" &&
              pathname.startsWith(item.href + "/"));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[9px] font-semibold transition-colors sm:min-h-[56px] sm:gap-1 sm:px-1 sm:py-2 sm:text-[10px]",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              {isActive && (
                <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-primary" aria-hidden />
              )}
              <AnimatedIcon
                icon={Icon}
                tone={NAV_ICON_TONE[item.icon] ?? "sky"}
                motion={isActive ? "bounce" : "none"}
                size="sm"
                variant={isActive ? "solid" : "soft"}
                className="scale-90"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
