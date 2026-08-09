"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { AdminDashboard } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function InstituteAdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AdminDashboard | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user && user.role !== "SUPER_ADMIN") {
      api.getAdminDashboard().then(setStats).catch(console.error);
    }
  }, [user]);

  if (loading || !user) return null;

  const statCards = [
    { label: "Students", value: stats?.studentCount ?? 0 },
    { label: "Teachers", value: stats?.teacherCount ?? 0 },
    { label: "Courses", value: stats?.courseCount ?? 0 },
    { label: "Batches", value: stats?.batchCount ?? 0 },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="mb-6">
        <p className="text-slate-600">
          Welcome back, {user.firstName}. Manage your institute from here.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-6">
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-8">
        <CardContent className="pt-6">
          <h2 className="text-lg font-semibold text-slate-900">Getting Started</h2>
          <ol className="mt-4 list-inside list-decimal space-y-2 text-sm text-slate-600">
            <li>Create your first course</li>
            <li>Add subjects to the course</li>
            <li>Add teachers</li>
            <li>Create batches and assign students</li>
          </ol>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
