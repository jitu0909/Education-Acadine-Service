export const BRAND = {
  name: "EDVANTA",
  tagline: "Run your institute smarter",
  description:
    "The modern operating system for coaching institutes — students, teachers, batches, attendance, and growth in one trusted platform.",
  colors: {
    primary: "#0369A1",
    primaryLight: "#0EA5E9",
    accent: "#4F46E5",
    heroFrom: "#EFF6FF",
    heroTo: "#F8FAFC",
  },
} as const;

export const TRUST_STATS = [
  { value: "100+", label: "Hours saved monthly" },
  { value: "1", label: "Unified admin portal" },
  { value: "100%", label: "Tenant data isolation" },
  { value: "24/7", label: "Secure cloud access" },
] as const;

export const FEATURES = [
  {
    title: "Students & batches",
    desc: "Enroll students, assign batches, and manage the full academic lifecycle from one dashboard.",
    emoji: "👥",
  },
  {
    title: "Attendance & daily ops",
    desc: "Mark attendance by batch, track presence trends, and keep parents and admins aligned.",
    emoji: "📋",
  },
  {
    title: "Study material & notices",
    desc: "Share notes, PDFs, and institute announcements with the right audience instantly.",
    emoji: "📚",
  },
  {
    title: "Branded institute experience",
    desc: "Your institute name, colors, and identity — professional portals for admins, teachers, and students.",
    emoji: "🏫",
  },
  {
    title: "Role-based portals",
    desc: "Separate secure views for institute admin, teachers, and students with clear permissions.",
    emoji: "🔐",
  },
  {
    title: "Built to scale",
    desc: "Multi-tenant architecture ready for one center or many — grow without operational chaos.",
    emoji: "📈",
  },
] as const;

export const ROLES = [
  {
    title: "Institute Admin",
    desc: "Manage courses, batches, teachers, students, fees roadmap, and institute-wide analytics.",
    cta: "Admin portal",
  },
  {
    title: "Teachers",
    desc: "Take attendance, upload material, publish notices, and manage assigned batches.",
    cta: "Teacher login",
  },
  {
    title: "Students",
    desc: "View batch info, attendance, study material, and institute notices in one place.",
    cta: "Student login",
  },
] as const;
