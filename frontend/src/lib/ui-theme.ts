import type { IconMotion, IconTone } from "@/components/ui/AnimatedIcon";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileText,
  GraduationCap,
  Heart,
  Layers,
  Settings,
  Users,
  Wallet,
} from "lucide-react";

export const STAT_THEME_TO_TONE: Record<string, IconTone> = {
  blue: "sky",
  indigo: "cyan",
  emerald: "emerald",
  amber: "amber",
  violet: "violet",
};

export const STAT_THEME_MOTION: IconMotion[] = ["float", "bounce", "pulse", "wiggle", "float", "bounce"];

export const NAV_ICON_TONE: Record<string, IconTone> = {
  dashboard: "sky",
  institutes: "cyan",
  plans: "amber",
  students: "sky",
  teachers: "cyan",
  courses: "emerald",
  batches: "violet",
  attendance: "emerald",
  materials: "sky",
  notices: "amber",
  fees: "amber",
  assignments: "cyan",
  tests: "sky",
  results: "emerald",
  mychild: "rose",
  settings: "slate",
};

export interface PageIconConfig {
  icon: LucideIcon;
  tone: IconTone;
  motion?: IconMotion;
}

export const PAGE_ICONS: Record<string, PageIconConfig> = {
  dashboard: { icon: BarChart3, tone: "sky", motion: "float" },
  institutes: { icon: Building2, tone: "cyan", motion: "pulse" },
  plans: { icon: CreditCard, tone: "amber", motion: "bounce" },
  students: { icon: Users, tone: "sky", motion: "float" },
  teachers: { icon: GraduationCap, tone: "cyan", motion: "wiggle" },
  courses: { icon: BookOpen, tone: "emerald", motion: "pulse" },
  batches: { icon: Layers, tone: "violet", motion: "float" },
  attendance: { icon: CalendarCheck, tone: "emerald", motion: "pulse" },
  materials: { icon: FileText, tone: "sky", motion: "float" },
  notices: { icon: Bell, tone: "amber", motion: "bounce" },
  fees: { icon: Wallet, tone: "amber", motion: "pulse" },
  assignments: { icon: ClipboardList, tone: "cyan", motion: "float" },
  tests: { icon: ClipboardList, tone: "sky", motion: "bounce" },
  results: { icon: BarChart3, tone: "emerald", motion: "pulse" },
  mychild: { icon: Heart, tone: "rose", motion: "float" },
  settings: { icon: Settings, tone: "slate", motion: "none" },
};

export type PageIconKey = keyof typeof PAGE_ICONS;
