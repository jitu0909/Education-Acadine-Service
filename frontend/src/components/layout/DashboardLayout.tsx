"use client";

import { Sidebar, getNavForRole } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { Bell, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

function roleLabel(role: string) {
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function DashboardLayout({ children, title, subtitle }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const navItems = getNavForRole(user.role);
  const initials =
    `${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`.toUpperCase() || "U";

  return (
    <div className="min-h-screen">
      <Sidebar items={navItems} tenantName={user.tenantName} />

      <div className="pl-[var(--sidebar-width)]">
        <header className="sticky top-0 z-30 border-b border-border bg-white">
          <div className="flex h-14 items-center justify-between px-6">
            <div>
              {title && (
                <h1 className="font-display text-lg font-bold tracking-tight text-foreground">{title}</h1>
              )}
              {subtitle && (
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="rounded-xl p-2.5 text-muted-foreground transition-colors hover:bg-white/80 hover:text-foreground"
                title="Notifications"
              >
                <Bell className="h-4 w-4" />
              </button>
              <div className="mx-1 hidden h-6 w-px bg-border/60 sm:block" />
              <div className="hidden items-center gap-2.5 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                  {initials}
                </div>
                <div className="text-right leading-tight">
                  <p className="text-xs font-semibold text-foreground">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{roleLabel(user.role)}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { logout(); router.push("/login"); }} title="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="app-main">
          <div className="page-shell">{children}</div>
        </main>
      </div>
    </div>
  );
}
