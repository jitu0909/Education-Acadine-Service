"use client";

import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { PanelCard } from "@/components/ui/PanelCard";
import type { LucideIcon } from "lucide-react";
import type { IconMotion, IconTone } from "@/components/ui/AnimatedIcon";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

export interface QuickAction {
  label: string;
  href: string;
  icon: LucideIcon;
  color: string;
  tone?: IconTone;
  motion?: IconMotion;
}

const defaultTones: IconTone[] = ["sky", "cyan", "emerald", "amber", "violet", "rose"];
const defaultMotions: IconMotion[] = ["float", "bounce", "pulse", "wiggle", "float", "bounce"];

interface QuickActionGridProps {
  actions: QuickAction[];
  title?: string;
  description?: string;
  className?: string;
}

export function QuickActionGrid({
  actions,
  title = "Quick actions",
  description,
  className,
}: QuickActionGridProps) {
  return (
    <PanelCard className={className} hover={false}>
      <h3 className="font-display text-base font-bold">{title}</h3>
      {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {actions.map((action, i) => (
          <Link
            key={action.label}
            href={action.href}
            className="quick-action group"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <AnimatedIcon
              icon={action.icon}
              tone={action.tone ?? defaultTones[i % defaultTones.length]}
              motion={action.motion ?? defaultMotions[i % defaultMotions.length]}
              size="sm"
              variant="soft"
              className="group-hover:scale-105"
            />
            <span className="min-w-0 flex-1">{action.label}</span>
            <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </div>
    </PanelCard>
  );
}
