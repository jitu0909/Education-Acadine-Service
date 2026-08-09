"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Plan, Tenant } from "@/types";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function InstitutesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    code: "",
    email: "",
    phone: "",
    planId: "",
    adminEmail: "",
    adminPassword: "",
    adminFirstName: "",
    adminLastName: "",
  });

  useEffect(() => {
    if (!loading && (!user || user.role !== "SUPER_ADMIN")) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  const load = () => {
    api.getTenants().then(setTenants).catch(console.error);
    api.getPlans().then(setPlans).catch(console.error);
  };

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") load();
  }, [user]);

  const handleCreate = async () => {
    setSubmitting(true);
    setError("");
    try {
      await api.createTenant({
        ...form,
        planId: Number(form.planId),
      });
      setModalOpen(false);
      setForm({
        name: "", code: "", email: "", phone: "", planId: "",
        adminEmail: "", adminPassword: "", adminFirstName: "", adminLastName: "",
      });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create institute");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return null;

  return (
    <DashboardLayout title="Institutes">
      <PageHeader
        title="Institutes"
        description="Manage coaching institutes on the platform"
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Institute
          </Button>
        }
      />

      <Table
        headers={["Name", "Code", "Plan", "Admin", "Status", "Subscription"]}
        isEmpty={tenants.length === 0}
      >
        {tenants.map((t) => (
          <TableRow key={t.id}>
            <TableCell>{t.name}</TableCell>
            <TableCell>{t.code}</TableCell>
            <TableCell>{t.planName || "—"}</TableCell>
            <TableCell>{t.adminEmail || "—"}</TableCell>
            <TableCell>
              <Badge variant={t.status === "ACTIVE" ? "success" : "warning"}>
                {t.status}
              </Badge>
            </TableCell>
            <TableCell>{t.subscriptionStatus}</TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Institute"
        footer={
          <ModalFooter
            onCancel={() => setModalOpen(false)}
            onSubmit={handleCreate}
            loading={submitting}
            submitLabel="Create Institute"
          />
        }
      >
        <div className="space-y-4">
          <Input
            label="Institute Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="ABC Physics Classes"
          />
          <Input
            label="Code"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="APC"
          />
          <Select
            label="Plan"
            value={form.planId}
            onChange={(v) => setForm({ ...form, planId: v })}
            options={plans.map((p) => ({
              value: String(p.id),
              label: `${p.name} — ₹${p.price}/mo`,
            }))}
          />
          <Input
            label="Admin Email"
            type="email"
            value={form.adminEmail}
            onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
          />
          <Input
            label="Admin Password"
            type="password"
            value={form.adminPassword}
            onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
          />
          <Input
            label="Admin First Name"
            value={form.adminFirstName}
            onChange={(e) => setForm({ ...form, adminFirstName: e.target.value })}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
