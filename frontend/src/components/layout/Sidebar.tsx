"use client";

import { Logo } from "@/components/brand/Logo";
import { AnimatedIcon } from "@/components/ui/AnimatedIcon";
import { Modal } from "@/components/ui/Modal";
import { NAV_ICON_TONE } from "@/lib/ui-theme";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem, UserRole } from "@/types";
import type { LucideIcon } from "lucide-react";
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
  ClipboardCheck,
  BarChart3,
  Heart,
  X,
  Phone,
  Mail,
} from "lucide-react";
import { useState } from "react";

const iconMap: Record<string, LucideIcon> = {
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
  tests: ClipboardCheck,
  results: BarChart3,
  mychild: Heart,
  settings: Settings,
};

interface SidebarProps {
  items: NavItem[];
  tenantName?: string | null;
  className?: string;
  onLinkClick?: () => void;
  showClose?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  items,
  tenantName,
  className,
  onLinkClick,
  showClose,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpLoading, setHelpLoading] = useState(false);
  const [contact, setContact] = useState<{ name: string; phone?: string; email?: string } | null>(
    null
  );

  const openHelp = async () => {
    setHelpOpen(true);
    if (contact) return;
    setHelpLoading(true);
    try {
      const data = await api.getInstituteContact();
      setContact(data);
    } catch {
      setContact({ name: tenantName ?? "Your institute" });
    } finally {
      setHelpLoading(false);
    }
  };

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-50 flex h-[100dvh] w-[min(85vw,280px)] flex-col border-r border-border bg-[hsl(var(--sidebar-bg))] md:w-[var(--sidebar-width)]",
        className
      )}
    >
      <div className="flex items-start justify-between border-b border-border px-4 py-4 sm:px-5 sm:py-5">
        <div className="min-w-0 flex-1">
          {tenantName ? (
            <div>
              <Logo size="sm" href="/app" showIcon />
              <p className="mt-2 truncate text-sm font-semibold text-foreground">{tenantName}</p>
              <p className="text-[11px] text-muted-foreground">Powered by EDVEXA</p>
            </div>
          ) : (
            <Logo showTagline size="md" href="/" />
          )}
        </div>
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-2 rounded-lg p-2 text-muted-foreground hover:bg-slate-50 md:hidden"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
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
              onClick={onLinkClick}
              className={cn(
                "group flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors",
                isActive
                  ? "nav-item-active"
                  : "border-l-[3px] border-transparent text-muted-foreground hover:bg-slate-50 hover:text-foreground"
              )}
            >
              <AnimatedIcon
                icon={Icon}
                tone={NAV_ICON_TONE[item.icon] ?? "sky"}
                motion={isActive ? "pulse" : "none"}
                size="sm"
                variant="soft"
                className={cn(!isActive && "opacity-90 group-hover:scale-105")}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <button
          type="button"
          onClick={openHelp}
          className="w-full rounded-lg border border-sky-100 bg-white px-4 py-3 text-left transition-colors hover:border-sky-200 hover:bg-sky-50/50"
        >
          <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-700/80">
            Need help?
          </p>
          <p className="mt-0.5 text-sm font-medium text-foreground">
            {tenantName ? "Institute contact details" : "Contact support"}
          </p>
        </button>
      </div>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="Institute contact">
        <div className="space-y-4 text-sm">
          {helpLoading ? (
            <p className="text-muted-foreground">Loading contact details...</p>
          ) : (
            <>
              <p className="font-medium text-foreground">{contact?.name ?? tenantName ?? "Your institute"}</p>
              {contact?.phone ? (
                <a
                  href={`tel:${contact.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-2 text-foreground hover:text-primary"
                >
                  <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {contact.phone}
                </a>
              ) : (
                <p className="text-muted-foreground">Phone number not set by institute.</p>
              )}
              {contact?.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2 text-foreground hover:text-primary"
                >
                  <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                  {contact.email}
                </a>
              ) : (
                <p className="text-muted-foreground">Email not set by institute.</p>
              )}
            </>
          )}
        </div>
      </Modal>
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
  { label: "Tests & Results", href: "/app/tests", icon: "tests", roles: ["INSTITUTE_ADMIN", "TEACHER"] },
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
      { label: "Tests & Results", href: "/app/tests", icon: "tests", roles: ["TEACHER"] },
    ];
  }
  if (role === "PARENT") {
    return [
      { label: "My Child", href: "/app/my-child", icon: "mychild", roles: ["PARENT"] },
      { label: "Notices", href: "/app/notices", icon: "notices", roles: ["PARENT"] },
    ];
  }
  if (role === "STUDENT") {
    return [
      { label: "Dashboard", href: "/app", icon: "dashboard", roles: ["STUDENT"] },
      { label: "My Results", href: "/app/results", icon: "results", roles: ["STUDENT"] },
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

/** Short nav for mobile bottom bar — tuned for thumb reach on phones */
export function getMobileBottomNav(role: UserRole): NavItem[] {
  if (role === "SUPER_ADMIN") {
    return [
      { label: "Home", href: "/super-admin", icon: "dashboard", roles: ["SUPER_ADMIN"] },
      { label: "Institutes", href: "/super-admin/institutes", icon: "institutes", roles: ["SUPER_ADMIN"] },
      { label: "Plans", href: "/super-admin/plans", icon: "plans", roles: ["SUPER_ADMIN"] },
    ];
  }
  if (role === "INSTITUTE_ADMIN") {
    return [
      { label: "Home", href: "/app", icon: "dashboard", roles: ["INSTITUTE_ADMIN"] },
      { label: "Students", href: "/app/students", icon: "students", roles: ["INSTITUTE_ADMIN"] },
      { label: "Attendance", href: "/app/attendance", icon: "attendance", roles: ["INSTITUTE_ADMIN"] },
      { label: "Tests", href: "/app/tests", icon: "tests", roles: ["INSTITUTE_ADMIN"] },
      { label: "Fees", href: "/app/fees", icon: "fees", roles: ["INSTITUTE_ADMIN"] },
    ];
  }
  if (role === "TEACHER") {
    return [
      { label: "Home", href: "/app", icon: "dashboard", roles: ["TEACHER"] },
      { label: "Attendance", href: "/app/attendance", icon: "attendance", roles: ["TEACHER"] },
      { label: "Tests", href: "/app/tests", icon: "tests", roles: ["TEACHER"] },
      { label: "Material", href: "/app/materials", icon: "materials", roles: ["TEACHER"] },
      { label: "Notices", href: "/app/notices", icon: "notices", roles: ["TEACHER"] },
    ];
  }
  if (role === "PARENT") {
    return [
      { label: "My Child", href: "/app/my-child", icon: "mychild", roles: ["PARENT"] },
      { label: "Notices", href: "/app/notices", icon: "notices", roles: ["PARENT"] },
    ];
  }
  if (role === "STUDENT") {
    return [
      { label: "Dashboard", href: "/app", icon: "dashboard", roles: ["STUDENT"] },
      { label: "Results", href: "/app/results", icon: "results", roles: ["STUDENT"] },
      { label: "Material", href: "/app/materials", icon: "materials", roles: ["STUDENT"] },
      { label: "Notices", href: "/app/notices", icon: "notices", roles: ["STUDENT"] },
      { label: "Fees", href: "/app/fees", icon: "fees", roles: ["STUDENT"] },
    ];
  }
  return [];
}

export { iconMap };
