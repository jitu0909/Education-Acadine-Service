"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useNotify } from "@/hooks/useNotify";
import { api } from "@/services/api";
import type { Plan } from "@/types";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

export default function PlansPage() {
  const { user, loading } = useRequireAuth(["SUPER_ADMIN"]);
  const notify = useNotify();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", price: "", billingCycle: "MONTHLY", maxStudents: "100", maxTeachers: "10",
  });

  const load = () => api.getPlans().then(setPlans).catch(console.error);

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") load();
  }, [user]);

  const handleCreate = async () => {
    setSubmitting(true);
    try {
      await api.createPlan({
        name: form.name,
        price: Number(form.price),
        billingCycle: form.billingCycle,
        maxStudents: Number(form.maxStudents),
        maxTeachers: Number(form.maxTeachers),
      });
      setModalOpen(false);
      setForm({ name: "", price: "", billingCycle: "MONTHLY", maxStudents: "100", maxTeachers: "10" });
      load();
      notify.success("Plan created");
    } catch (err) {
      notify.error("Failed to create plan", err instanceof Error ? err.message : "Failed to create plan");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Plans">
      <PageHeader
        iconKey="plans"
        title="Subscription Plans"
        description="Pricing plans for EDVEXA institutes"
        action={<Button onClick={() => setModalOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Plan</Button>}
      />

      <Table headers={["Plan", "Price", "Students", "Teachers", "Billing", "Status"]} isEmpty={plans.length === 0}>
        {plans.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="font-medium">{p.name}</TableCell>
            <TableCell>₹{p.price}/mo</TableCell>
            <TableCell>{p.maxStudents}</TableCell>
            <TableCell>{p.maxTeachers}</TableCell>
            <TableCell>{p.billingCycle}</TableCell>
            <TableCell><Badge variant="success">{p.status}</Badge></TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Plan"
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSubmit={handleCreate} loading={submitting} submitLabel="Create Plan" />}>
        <div className="space-y-4">
          <Input label="Plan Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Price (₹/month)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <Input label="Max Students" type="number" value={form.maxStudents} onChange={(e) => setForm({ ...form, maxStudents: e.target.value })} />
          <Input label="Max Teachers" type="number" value={form.maxTeachers} onChange={(e) => setForm({ ...form, maxTeachers: e.target.value })} />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
