import type { IconMotion, IconTone } from "@/components/ui/AnimatedIcon";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  GraduationCap,
  HeartHandshake,
  Layers,
  LineChart,
  Megaphone,
  Shield,
  Smartphone,
  Users,
  Wallet,
} from "lucide-react";

export const BRAND = {
  name: "EDVANTA",
  tagline: "Your institute operating system",
  description:
    "EDVANTA unifies daily operations for coaching institutes and academies — batches, attendance, fees, materials, parent updates, and results on one secure platform.",
  colors: {
    primary: "#0369A1",
    primaryLight: "#0EA5E9",
    accent: "#0891B2",
    heroFrom: "#F0F9FF",
    heroTo: "#F8FAFC",
    logoGradient: ["#0C4A6E", "#0369A1", "#0284C7", "#22D3EE"] as const,
    wordmark: { from: "#0C4A6E", via: "#0369A1", to: "#06B6D4" },
  },
} as const;

export const TRUST_STATS = [
  { end: 4, suffix: "", label: "Role-based portals", icon: Users, tone: "sky" as IconTone, motion: "float" as IconMotion },
  { end: 1, suffix: "", label: "Unified admin hub", icon: Layers, tone: "cyan" as IconTone, motion: "pulse" as IconMotion },
  { end: 100, suffix: "%", label: "Tenant data isolation", icon: Shield, tone: "emerald" as IconTone, motion: "bounce" as IconMotion },
  { end: 24, suffix: "/7", label: "Cloud access", icon: Smartphone, tone: "violet" as IconTone, motion: "wiggle" as IconMotion },
] as const;

export const HERO_PREVIEW_STATS = [
  { end: 342, suffix: "", label: "Students", color: "bg-sky-700", icon: Users },
  { end: 12, suffix: "", label: "Batches", color: "bg-cyan-600", icon: Layers },
  { end: 18, suffix: "", label: "Fees pending", color: "bg-amber-500", icon: Wallet },
  { end: 91, suffix: "%", label: "Present today", color: "bg-emerald-600", icon: CalendarCheck },
] as const;

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Launch your institute space",
    desc: "Create courses, batches, and staff logins — your tenant is isolated and ready in minutes.",
  },
  {
    step: "02",
    title: "Run daily operations",
    desc: "Mark attendance, share material, assign fees, and notify parents from one connected hub.",
  },
  {
    step: "03",
    title: "Track progress together",
    desc: "Upload test marks, share report links, and give students and parents clear visibility.",
  },
] as const;

export const FEATURES = [
  {
    title: "Batch & student lifecycle",
    desc: "Courses, batches, enrollments, and teacher assignments — structured from day one.",
  },
  {
    title: "Attendance & parent alerts",
    desc: "Daily attendance with optional SMS-style absent alerts so parents stay informed.",
  },
  {
    title: "Fees & institute notices",
    desc: "Track fee status, publish announcements, and share study material by batch.",
  },
  {
    title: "Tests & progress reports",
    desc: "Upload marks, share report links, and highlight topics that need attention.",
  },
  {
    title: "Multi-tenant by design",
    desc: "Each institute gets its own secure space — built for one centre or many branches.",
  },
  {
    title: "Mobile-ready for every role",
    desc: "Admins, teachers, students, and parents can work from phone or desktop.",
  },
] as const;

export const ROLES = [
  {
    title: "Institute Admin",
    desc: "Control courses, batches, staff, fees, settings, and institute-wide visibility.",
    cta: "Admin sign in",
  },
  {
    title: "Teachers",
    desc: "Run batches day to day — attendance, material, assignments, and test marks.",
    cta: "Teacher sign in",
  },
  {
    title: "Students",
    desc: "See batch info, attendance, fees, assignments, materials, and personal results.",
    cta: "Student sign in",
  },
  {
    title: "Parents",
    desc: "Follow your child's attendance, fees, results, and institute notices in one view.",
    cta: "Parent sign in",
  },
] as const;

export const LOGIN_POINTS = [
  { text: "Separate secure portal for every role", icon: Shield, tone: "sky" as IconTone },
  { text: "Parent visibility for attendance & results", icon: HeartHandshake, tone: "rose" as IconTone },
  { text: "Built for coaching centres and academies", icon: GraduationCap, tone: "emerald" as IconTone },
] as const;

export const CAPABILITY_PILLS: {
  label: string;
  icon: LucideIcon;
  tone: IconTone;
  motion: IconMotion;
}[] = [
  { label: "Attendance", icon: CalendarCheck, tone: "emerald", motion: "bounce" },
  { label: "Fee tracking", icon: Wallet, tone: "amber", motion: "pulse" },
  { label: "Test results", icon: ClipboardList, tone: "sky", motion: "float" },
  { label: "Parent alerts", icon: Bell, tone: "rose", motion: "wiggle" },
  { label: "Study material", icon: BookOpen, tone: "cyan", motion: "float" },
  { label: "Batch management", icon: Layers, tone: "violet", motion: "bounce" },
  { label: "Analytics", icon: BarChart3, tone: "sky", motion: "pulse" },
  { label: "Mobile portals", icon: Smartphone, tone: "cyan", motion: "float" },
  { label: "Notices", icon: Megaphone, tone: "amber", motion: "wiggle" },
  { label: "Secure access", icon: Shield, tone: "slate", motion: "spin-slow" },
];

export const SHOWCASE_CARDS = [
  {
    title: "Daily attendance made simple",
    tag: "Operations",
    desc: "Teachers mark attendance in seconds; parents get instant visibility.",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80",
    icon: CalendarCheck,
    tone: "emerald" as IconTone,
    motion: "bounce" as IconMotion,
  },
  {
    title: "Results parents can trust",
    tag: "Academics",
    desc: "Share detailed score summaries and answer sheets with one link.",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=80",
    icon: LineChart,
    tone: "sky" as IconTone,
    motion: "float" as IconMotion,
  },
  {
    title: "Connected coaching teams",
    tag: "Community",
    desc: "Admins, teachers, students, and parents — each with their own portal.",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80",
    icon: Users,
    tone: "cyan" as IconTone,
    motion: "pulse" as IconMotion,
  },
] as const;

export const ROLE_VISUALS = [
  { icon: Shield, tone: "sky" as IconTone, motion: "float" as IconMotion },
  { icon: GraduationCap, tone: "cyan" as IconTone, motion: "bounce" as IconMotion },
  { icon: BookOpen, tone: "emerald" as IconTone, motion: "pulse" as IconMotion },
  { icon: HeartHandshake, tone: "rose" as IconTone, motion: "wiggle" as IconMotion },
] as const;

export const STEP_VISUALS = [
  { icon: Layers, tone: "sky" as IconTone, motion: "bounce" as IconMotion },
  { icon: CalendarCheck, tone: "emerald" as IconTone, motion: "float" as IconMotion },
  { icon: BarChart3, tone: "cyan" as IconTone, motion: "pulse" as IconMotion },
] as const;

export const FEATURE_VISUALS = [
  { tone: "sky" as IconTone, motion: "float" as IconMotion },
  { tone: "emerald" as IconTone, motion: "bounce" as IconMotion },
  { tone: "amber" as IconTone, motion: "pulse" as IconMotion },
  { tone: "cyan" as IconTone, motion: "wiggle" as IconMotion },
  { tone: "violet" as IconTone, motion: "float" as IconMotion },
  { tone: "rose" as IconTone, motion: "bounce" as IconMotion },
] as const;
