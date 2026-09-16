"use client";

import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Sidebar, getMobileBottomNav, getNavForRole } from "@/components/layout/Sidebar";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/useToast";
import { api } from "@/services/api";
import type { AppNotification } from "@/types";
import { Bell, LogOut, Menu } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  hideTitle?: boolean;
}

function roleLabel(role: string) {
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function DashboardLayout({ children, title, subtitle, hideTitle }: DashboardLayoutProps) {
  const { user, loading, logout } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  useEffect(() => {
    if (!user) return;
    api.getNotifications().then(setNotifications).catch(() => {});
    api.getUnreadNotificationCount().then((r) => setUnread(r.count)).catch(() => {});
  }, [user]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen]);

  if (loading || !user) return <AuthLoadingScreen />;

  const navItems = getNavForRole(user.role);
  const bottomNavItems = getMobileBottomNav(user.role);
  const showBottomNav = bottomNavItems.length > 0;
  const initials =
    `${user.firstName?.charAt(0) || ""}${user.lastName?.charAt(0) || ""}`.toUpperCase() || "U";

  const markRead = async (id: number) => {
    await api.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    setUnread((c) => Math.max(0, c - 1));
    toast({ title: "Notification marked read", variant: "success" });
  };

  return (
    <div className="min-h-[100dvh]">
      <Sidebar items={navItems} tenantName={user.tenantName} className="hidden md:flex" />

      {mobileNavOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
            aria-label="Close menu overlay"
            onClick={() => setMobileNavOpen(false)}
          />
          <Sidebar
            items={navItems}
            tenantName={user.tenantName}
            className="md:hidden"
            showClose
            onClose={() => setMobileNavOpen(false)}
            onLinkClick={() => setMobileNavOpen(false)}
          />
        </>
      )}

      <div className="md:pl-[var(--sidebar-width)]">
        <header className="sticky top-0 z-30 border-b border-border border-t-[3px] border-t-primary bg-white">
          <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-xl p-2.5 text-muted-foreground transition-colors hover:bg-slate-50 hover:text-foreground md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                {!hideTitle && title && (
                  <h1 className="truncate font-display text-base font-bold tracking-tight text-foreground sm:text-lg">
                    {title}
                  </h1>
                )}
                {!hideTitle && subtitle && (
                  <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() => setOpen((v) => !v)}
                  className="relative rounded-xl p-2.5 text-muted-foreground transition-colors hover:bg-slate-50 hover:text-foreground"
                  title="Notifications"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unread > 0 && (
                    <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </button>
                {open && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-[min(calc(100vw-1.5rem),20rem)] rounded-lg border border-border bg-white shadow-lg">
                    <div className="border-b border-border px-4 py-3 text-sm font-semibold">Notifications</div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="px-4 py-6 text-center text-sm text-muted-foreground">No notifications</p>
                      ) : (
                        notifications.slice(0, 10).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => !n.read && markRead(n.id)}
                            className={`block w-full border-b border-border px-4 py-3 text-left text-sm hover:bg-slate-50 ${!n.read ? "bg-blue-50/50" : ""}`}
                          >
                            <p className="font-medium">{n.title}</p>
                            <p className="mt-0.5 whitespace-pre-line text-xs text-muted-foreground">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="mx-1 hidden h-6 w-px bg-border/60 sm:block" />
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white sm:hidden">
                {initials}
              </div>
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
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  logout();
                  router.push("/login");
                }}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className={showBottomNav ? "app-main app-main-mobile-nav" : "app-main"}>
          <div className="page-shell">{children}</div>
        </main>
      </div>

      {showBottomNav && <MobileBottomNav items={bottomNavItems} />}
    </div>
  );
}
