"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Batch, Student } from "@/types";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function StudentsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    parentMobile: "",
    batchId: "",
    admissionDate: "",
  });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const load = () => {
    api.getStudents().then((r) => setStudents(r.content)).catch(console.error);
    api.getBatches().then(setBatches).catch(console.error);
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", mobile: "", parentMobile: "", batchId: "", admissionDate: "" });
    setModalOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setForm({
      name: s.name,
      mobile: s.mobile || "",
      parentMobile: s.parentMobile || "",
      batchId: s.batchId ? String(s.batchId) : "",
      admissionDate: s.admissionDate || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        mobile: form.mobile || null,
        parentMobile: form.parentMobile || null,
        batchId: form.batchId ? Number(form.batchId) : null,
        admissionDate: form.admissionDate || null,
      };
      if (editing) {
        await api.updateStudent(editing.id, payload);
      } else {
        await api.createStudent(payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Deactivate this student?")) return;
    await api.deleteStudent(id);
    load();
  };

  if (loading || !user) return null;

  return (
    <DashboardLayout title="Students">
      <PageHeader
        title="Students"
        description="Manage student records"
        action={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        }
      />

      <Table
        headers={["Name", "Mobile", "Parent Mobile", "Batch", "Actions"]}
        isEmpty={students.length === 0}
      >
        {students.map((s) => (
          <TableRow key={s.id}>
            <TableCell className="font-medium">{s.name}</TableCell>
            <TableCell>{s.mobile || "—"}</TableCell>
            <TableCell>{s.parentMobile || "—"}</TableCell>
            <TableCell>{s.batchName || "—"}</TableCell>
            <TableCell>
              <div className="flex gap-2">
                <button onClick={() => openEdit(s)} className="text-slate-400 hover:text-blue-600">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(s.id)} className="text-slate-400 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Student" : "Add Student"}
        footer={
          <ModalFooter
            onCancel={() => setModalOpen(false)}
            onSubmit={handleSubmit}
            loading={submitting}
          />
        }
      >
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <Input label="Parent Mobile" value={form.parentMobile} onChange={(e) => setForm({ ...form, parentMobile: e.target.value })} />
          <Select
            label="Batch"
            value={form.batchId}
            onChange={(v) => setForm({ ...form, batchId: v })}
            options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
          />
          <Input label="Admission Date" type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
