"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useConfirm } from "@/hooks/useConfirm";
import { useNotify } from "@/hooks/useNotify";
import { api } from "@/services/api";
import type { Plan, Tenant } from "@/types";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

export default function InstitutesPage() {
  const { user, loading } = useRequireAuth(["SUPER_ADMIN"]);
  const { confirm } = useConfirm();
  const notify = useNotify();
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "", code: "", email: "", phone: "", planId: "",
    adminEmail: "", adminPassword: "", adminFirstName: "", adminLastName: "",
  });

  const load = () => {
    api.getTenants().then(setTenants).catch(console.error);
    api.getPlans()
      .then((data) => {
        setPlans(data);
        if (data.length > 0) {
          setForm((prev) => (prev.planId ? prev : { ...prev, planId: String(data[0].id) }));
        }
      })
      .catch((err) => {
        console.error(err);
        notify.error("Failed to load plans", "Restart the backend and try again.");
      });
  };

  useEffect(() => {
    if (user?.role === "SUPER_ADMIN") load();
  }, [user]);

  const handleCreate = async () => {
    setSubmitting(true);
    if (!form.planId) {
      notify.warning("Select a plan", "Please select a subscription plan.");
      setSubmitting(false);
      return;
    }
    try {
      await api.createTenant({ ...form, planId: Number(form.planId) });
      setModalOpen(false);
      setForm({ name: "", code: "", email: "", phone: "", planId: "", adminEmail: "", adminPassword: "", adminFirstName: "", adminLastName: "" });
      load();
      notify.success("Institute created");
    } catch (err) {
      notify.error("Failed to create institute", err instanceof Error ? err.message : "Failed to create institute");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (tenant: Tenant) => {
    const next = tenant.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const action = next === "ACTIVE" ? "Activate" : "Deactivate";
    const ok = await confirm({
      title: `${action} institute?`,
      description:
        next === "INACTIVE"
          ? `Deactivate ${tenant.name}? Institute admins and users will not be able to sign in until you activate it again.`
          : `Activate ${tenant.name}? Institute admins and users will be able to sign in again.`,
      confirmLabel: action,
      tone: next === "INACTIVE" ? "danger" : "default",
    });
    if (!ok) return;
    try {
      await api.updateTenantStatus(tenant.id, next);
      load();
      notify.success(`Institute ${next === "ACTIVE" ? "activated" : "deactivated"}`);
    } catch (err) {
      notify.error(
        `Failed to ${action.toLowerCase()} institute`,
        err instanceof Error ? err.message : `Failed to ${action.toLowerCase()} institute`
      );
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Institutes">
      <PageHeader
        iconKey="institutes"
        title="Institutes"
        description="Manage coaching institutes on EDVEXA"
        action={<Button onClick={() => setModalOpen(true)}><Plus className="mr-2 h-4 w-4" />Create Institute</Button>}
      />

      <Table headers={["Name", "Code", "Plan", "Admin", "Status", "Actions"]} isEmpty={tenants.length === 0}>
        {tenants.map((t) => (
          <TableRow key={t.id}>
            <TableCell>{t.name}</TableCell>
            <TableCell>{t.code}</TableCell>
            <TableCell>{t.planName || "—"}</TableCell>
            <TableCell>{t.adminEmail || "—"}</TableCell>
            <TableCell>
              <Badge variant={t.status === "ACTIVE" ? "success" : "warning"}>{t.status}</Badge>
            </TableCell>
            <TableCell>
              <Button size="sm" variant="secondary" onClick={() => toggleStatus(t)}>
                {t.status === "ACTIVE" ? "Deactivate" : "Activate"}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Institute"
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSubmit={handleCreate} loading={submitting} submitLabel="Create Institute" />}>
        <div className="space-y-4">
          <Input label="Institute Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
          <Select
            label="Plan"
            value={form.planId}
            onChange={(v) => setForm({ ...form, planId: v })}
            options={plans.map((p) => ({ value: String(p.id), label: `${p.name} — Rs ${p.price}/mo` }))}
            placeholder={plans.length === 0 ? "No plans available" : "Select a plan"}
          />
          {plans.length === 0 && (
            <p className="text-xs text-amber-700">
              Plans could not be loaded. Check that the backend is running, then refresh this page.
            </p>
          )}
          <Input label="Admin Email" type="email" value={form.adminEmail} onChange={(e) => setForm({ ...form, adminEmail: e.target.value })} />
          <Input label="Admin Password" type="password" allowPasswordToggle value={form.adminPassword} onChange={(e) => setForm({ ...form, adminPassword: e.target.value })} />
          <Input label="Admin First Name" value={form.adminFirstName} onChange={(e) => setForm({ ...form, adminFirstName: e.target.value })} />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
