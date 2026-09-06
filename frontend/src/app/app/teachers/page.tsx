"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow, TableActions, tableActionClass } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api } from "@/services/api";
import type { Teacher } from "@/types";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function TeachersPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    qualification: "",
    createLogin: false,
    password: "",
  });

  const load = () => api.getTeachers().then(setTeachers).catch(console.error);
  useEffect(() => { if (user) load(); }, [user]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", email: "", mobile: "", qualification: "", createLogin: false, password: "" });
    setModalOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditing(t);
    setForm({
      name: t.name,
      email: t.email || "",
      mobile: t.mobile || "",
      qualification: t.qualification || "",
      createLogin: false,
      password: "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        mobile: form.mobile,
        qualification: form.qualification,
        createLogin: editing ? !editing.hasLogin && form.createLogin : form.createLogin,
        password: form.password || null,
      };
      if (editing) await api.updateTeacher(editing.id, payload);
      else await api.createTeacher(payload);
      setModalOpen(false);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Teachers">
      <PageHeader
        iconKey="teachers"
        title="Teachers"
        description="Manage teaching staff"
        action={<Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />Add Teacher</Button>}
      />

      <Table headers={["Name", "Email", "Login Email", "Mobile", "Qualification", "Actions"]} isEmpty={teachers.length === 0}>
        {teachers.map((t) => (
          <TableRow key={t.id}>
            <TableCell className="font-medium">{t.name}</TableCell>
            <TableCell>{t.email || "—"}</TableCell>
            <TableCell>{t.hasLogin ? t.loginEmail || t.email : "—"}</TableCell>
            <TableCell>{t.mobile || "—"}</TableCell>
            <TableCell>{t.qualification || "—"}</TableCell>
            <TableCell>
              <TableActions>
                <button onClick={() => openEdit(t)} className={tableActionClass("primary")}><Pencil className="h-4 w-4" /></button>
                <button onClick={async () => { if (confirm("Deactivate?")) { await api.deleteTeacher(t.id); load(); } }} className={tableActionClass("danger")}><Trash2 className="h-4 w-4" /></button>
              </TableActions>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Teacher" : "Add Teacher"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSubmit={handleSubmit} loading={submitting} />}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <Input label="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
          {(!editing || !editing.hasLogin) && (
            <>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.createLogin} onChange={(e) => setForm({ ...form, createLogin: e.target.checked })} />
                Create login account
              </label>
              {form.createLogin && (
                <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              )}
            </>
          )}
          {editing?.hasLogin && (
            <Input
              label="Reset password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Leave blank to keep current password"
            />
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
