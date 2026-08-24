"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { StatCard } from "@/components/ui/StatCard";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api } from "@/services/api";
import type { SuperAdminDashboard } from "@/types";
import { Building2, CreditCard, Users } from "lucide-react";
import { useEffect, useState } from "react";

export default function SuperAdminDashboard() {
  const { user, loading } = useRequireAuth(["SUPER_ADMIN"]);
  const [stats, setStats] = useState<SuperAdminDashboard | null>(null);

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      api.getSuperAdminDashboard().then(setStats).catch(console.error);
    }
  }, [user]);

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Platform Overview" subtitle="EDVANTA Super Admin">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total institutes" value={stats?.tenantCount ?? "—"} icon={Building2} theme="blue" />
        <StatCard label="Active institutes" value={stats?.activeTenantCount ?? "—"} icon={Users} theme="emerald" />
        <StatCard label="Plans" value={stats?.planCount ?? "—"} icon={CreditCard} theme="indigo" />
      </div>
    </DashboardLayout>
  );
}
