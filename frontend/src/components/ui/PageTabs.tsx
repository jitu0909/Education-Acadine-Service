"use client";

import { cn } from "@/lib/utils";

export interface PageTab {
  id: string;
  label: string;
  disabled?: boolean;
}

interface PageTabsProps {
  tabs: PageTab[];
  active: string;
  onChange: (id: string) => void;
  className?: string;
}

export function PageTabs({ tabs, active, onChange, className }: PageTabsProps) {
  return (
    <div className={cn("-mx-1 overflow-x-auto px-1 pb-1", className)}>
      <div className="flex min-w-max gap-1 rounded-xl bg-slate-100 p-1 sm:min-w-0 sm:w-full">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={cn(
              "whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-1 sm:text-sm",
              active === tab.id
                ? "bg-white text-primary shadow-sm"
                : "text-muted-foreground hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
