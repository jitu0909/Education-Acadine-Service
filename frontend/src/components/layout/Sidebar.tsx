import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem, UserRole } from "@/types";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  CalendarCheck,
  FileText,
  Bell,
  Settings,
  Building2,
  CreditCard,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  institutes: Building2,
  plans: CreditCard,
  students: Users,
  teachers: GraduationCap,
  courses: BookOpen,
  batches: Layers,
  attendance: CalendarCheck,
  materials: FileText,
  notices: Bell,
  settings: Settings,
};

interface SidebarProps {
  items: NavItem[];
  tenantName?: string | null;
  primaryColor?: string;
}

export function Sidebar({ items, tenantName, primaryColor = "#2563EB" }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className="fixed left-0 top-0 z-40 h-screen w-[var(--sidebar-width)] border-r border-slate-200 bg-white"
      style={{ "--primary": primaryColor } as React.CSSProperties}
    >
      <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg text-white text-sm font-bold"
          style={{ backgroundColor: primaryColor }}
        >
          {tenantName?.charAt(0) || "A"}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">
            {tenantName || "Acadine"}
          </p>
          <p className="text-xs text-slate-500">Education Platform</p>
        </div>
      </div>

      <nav className="space-y-1 p-4">
        {items.map((item) => {
          const Icon = iconMap[item.icon] || LayoutDashboard;
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export const superAdminNav: NavItem[] = [
  { label: "Dashboard", href: "/super-admin", icon: "dashboard", roles: ["SUPER_ADMIN"] },
  { label: "Institutes", href: "/super-admin/institutes", icon: "institutes", roles: ["SUPER_ADMIN"] },
  { label: "Plans", href: "/super-admin/plans", icon: "plans", roles: ["SUPER_ADMIN"] },
];

export const instituteAdminNav: NavItem[] = [
  { label: "Dashboard", href: "/app", icon: "dashboard", roles: ["INSTITUTE_ADMIN"] },
  { label: "Students", href: "/app/students", icon: "students", roles: ["INSTITUTE_ADMIN"] },
  { label: "Teachers", href: "/app/teachers", icon: "teachers", roles: ["INSTITUTE_ADMIN"] },
  { label: "Courses", href: "/app/courses", icon: "courses", roles: ["INSTITUTE_ADMIN"] },
  { label: "Batches", href: "/app/batches", icon: "batches", roles: ["INSTITUTE_ADMIN"] },
  { label: "Attendance", href: "/app/attendance", icon: "attendance", roles: ["INSTITUTE_ADMIN", "TEACHER"] },
  { label: "Study Material", href: "/app/materials", icon: "materials", roles: ["INSTITUTE_ADMIN", "TEACHER"] },
  { label: "Notices", href: "/app/notices", icon: "notices", roles: ["INSTITUTE_ADMIN", "TEACHER", "STUDENT"] },
  { label: "Settings", href: "/app/settings", icon: "settings", roles: ["INSTITUTE_ADMIN"] },
];

export function getNavForRole(role: UserRole): NavItem[] {
  if (role === "SUPER_ADMIN") return superAdminNav;
  if (role === "TEACHER") {
    return instituteAdminNav.filter((item) =>
      ["dashboard", "batches", "attendance", "materials", "notices"].includes(item.icon)
    );
  }
  if (role === "STUDENT") {
    return instituteAdminNav.filter((item) =>
      ["dashboard", "attendance", "materials", "notices"].includes(item.icon)
    );
  }
  return instituteAdminNav;
}
