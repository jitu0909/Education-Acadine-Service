"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Plan } from "@/types";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PlansPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);

  useEffect(() => {
    if (!loading && (!user || user.role !== "SUPER_ADMIN")) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") {
      api.getPlans().then(setPlans).catch(console.error);
    }
  }, [user]);

  if (loading || !user) return null;

  return (
    <DashboardLayout title="Plans">
      <PageHeader
        title="Subscription Plans"
        description="Pricing plans available for institutes"
      />

      <Table
        headers={["Plan", "Price", "Students", "Teachers", "Billing", "Status"]}
        isEmpty={plans.length === 0}
      >
        {plans.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="font-medium">{p.name}</TableCell>
            <TableCell>₹{p.price}/mo</TableCell>
            <TableCell>{p.maxStudents}</TableCell>
            <TableCell>{p.maxTeachers}</TableCell>
            <TableCell>{p.billingCycle}</TableCell>
            <TableCell>
              <Badge variant="success">{p.status}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </DashboardLayout>
  );
}
