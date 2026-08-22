import { Logo } from "@/components/brand/Logo";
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
  Wallet,
  ClipboardList,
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
  fees: Wallet,
  assignments: ClipboardList,
  settings: Settings,
};

interface SidebarProps {
  items: NavItem[];
  tenantName?: string | null;
}

export function Sidebar({ items, tenantName }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[var(--sidebar-width)] flex-col border-r border-border bg-white">
      <div className="border-b border-border px-5 py-5">
        {tenantName ? (
          <div>
            <Logo size="sm" />
            <p className="mt-3 truncate text-sm font-semibold text-foreground">{tenantName}</p>
            <p className="text-[11px] text-muted-foreground">Institute Portal</p>
          </div>
        ) : (
          <Logo showTagline size="md" />
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Menu
        </p>
        {items.map((item) => {
          const Icon = iconMap[item.icon] || LayoutDashboard;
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
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors",
                isActive
                  ? "nav-pill-active"
                  : "text-muted-foreground hover:bg-slate-50 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="rounded-lg bg-blue-50 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-600/80">Platform</p>
          <p className="mt-0.5 text-sm font-bold text-foreground">EDVANTA</p>
        </div>
      </div>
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
  { label: "Assignments", href: "/app/assignments", icon: "assignments", roles: ["INSTITUTE_ADMIN", "TEACHER", "STUDENT"] },
  { label: "Fees", href: "/app/fees", icon: "fees", roles: ["INSTITUTE_ADMIN", "STUDENT"] },
  { label: "Settings", href: "/app/settings", icon: "settings", roles: ["INSTITUTE_ADMIN"] },
];

export function getNavForRole(role: UserRole): NavItem[] {
  if (role === "SUPER_ADMIN") return superAdminNav;
  if (role === "TEACHER") {
    return [
      { label: "Dashboard", href: "/app", icon: "dashboard", roles: ["TEACHER"] },
      { label: "My Batches", href: "/app/batches", icon: "batches", roles: ["TEACHER"] },
      { label: "My Students", href: "/app/my-students", icon: "students", roles: ["TEACHER"] },
      { label: "Attendance", href: "/app/attendance", icon: "attendance", roles: ["TEACHER"] },
      { label: "Study Material", href: "/app/materials", icon: "materials", roles: ["TEACHER"] },
      { label: "Notices", href: "/app/notices", icon: "notices", roles: ["TEACHER"] },
      { label: "Assignments", href: "/app/assignments", icon: "assignments", roles: ["TEACHER"] },
    ];
  }
  if (role === "STUDENT") {
    return [
      { label: "Dashboard", href: "/app", icon: "dashboard", roles: ["STUDENT"] },
      { label: "My Batch", href: "/app/my-batch", icon: "batches", roles: ["STUDENT"] },
      { label: "Attendance", href: "/app/attendance", icon: "attendance", roles: ["STUDENT"] },
      { label: "Study Material", href: "/app/materials", icon: "materials", roles: ["STUDENT"] },
      { label: "Notices", href: "/app/notices", icon: "notices", roles: ["STUDENT"] },
      { label: "Assignments", href: "/app/assignments", icon: "assignments", roles: ["STUDENT"] },
      { label: "My Fees", href: "/app/fees", icon: "fees", roles: ["STUDENT"] },
    ];
  }
  return instituteAdminNav;
}
