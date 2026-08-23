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
  },
} as const;

export const TRUST_STATS = [
  { end: 4, suffix: "", label: "Role-based portals" },
  { end: 1, suffix: "", label: "Unified admin hub" },
  { end: 100, suffix: "%", label: "Tenant data isolation" },
  { end: 24, suffix: "/7", label: "Cloud access" },
] as const;

export const HERO_PREVIEW_STATS = [
  { end: 342, suffix: "", label: "Students", color: "bg-sky-700" },
  { end: 12, suffix: "", label: "Batches", color: "bg-cyan-600" },
  { end: 18, suffix: "", label: "Fees pending", color: "bg-amber-500" },
  { end: 91, suffix: "%", label: "Present today", color: "bg-emerald-600" },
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
  "Separate secure portal for every role",
  "Parent visibility for attendance & results",
  "Built for coaching centres and academies",
] as const;
