"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { SuperAdminDashboard } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function SuperAdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<SuperAdminDashboard | null>(null);

  useEffect(() => {
    if (!loading && (!user || user.role !== "SUPER_ADMIN")) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      api.getSuperAdminDashboard().then(setStats).catch(console.error);
    }
  }, [user]);

  if (loading || !user) return null;

  return (
    <DashboardLayout title="Super Admin Dashboard">
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { label: "Total Institutes", value: stats?.tenantCount ?? "—" },
          { label: "Active Institutes", value: stats?.activeTenantCount ?? "—" },
          { label: "Plans", value: stats?.planCount ?? "—" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
