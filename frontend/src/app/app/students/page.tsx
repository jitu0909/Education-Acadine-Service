"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow, TableActions, tableActionClass } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api } from "@/services/api";
import type { Batch, Student } from "@/types";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function StudentsPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    parentMobile: "",
    batchId: "",
    admissionDate: "",
    email: "",
    createLogin: false,
    password: "",
  });

  const load = (p = page, q = search) => {
    api.getStudents(p, q || undefined).then((r) => {
      setStudents(r.content);
      setTotalPages(r.totalPages);
    }).catch(console.error);
    api.getBatches().then(setBatches).catch(console.error);
  };

  useEffect(() => {
    if (user) load();
  }, [user, page]);

  const handleSearch = () => {
    setPage(0);
    load(0, search);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: "", mobile: "", parentMobile: "", batchId: "", admissionDate: "",
      email: "", createLogin: false, password: "",
    });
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
      email: s.loginEmail || "",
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
        mobile: form.mobile || null,
        parentMobile: form.parentMobile || null,
        batchId: form.batchId ? Number(form.batchId) : null,
        admissionDate: form.admissionDate || null,
        email: form.email || null,
        createLogin: !editing && form.createLogin,
        password: form.password || null,
      };
      if (editing) await api.updateStudent(editing.id, payload);
      else await api.createStudent(payload);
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
        description="Manage student records and portal logins"
        action={
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        }
      />

      <div className="filter-bar">
        <Input
          className="max-w-md flex-1"
          placeholder="Search by name or mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Button variant="secondary" onClick={handleSearch}>Search</Button>
      </div>

      <Table
        headers={["Name", "Mobile", "Batch", "Login", "Actions"]}
        isEmpty={students.length === 0}
      >
        {students.map((s) => (
          <TableRow key={s.id}>
            <TableCell className="font-medium">{s.name}</TableCell>
            <TableCell>{s.mobile || "—"}</TableCell>
            <TableCell>{s.batchName || "—"}</TableCell>
            <TableCell>{s.hasLogin ? s.loginEmail : "—"}</TableCell>
            <TableCell>
              <TableActions>
                <button onClick={() => openEdit(s)} className={tableActionClass("primary")}>
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(s.id)} className={tableActionClass("danger")}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </TableActions>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      {totalPages > 1 && (
        <div className="mt-4 flex gap-2">
          <Button variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button variant="secondary" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Student" : "Add Student"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSubmit={handleSubmit} loading={submitting} />}
      >
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <Input label="Parent Mobile" value={form.parentMobile} onChange={(e) => setForm({ ...form, parentMobile: e.target.value })} />
          <Select label="Batch" value={form.batchId} onChange={(v) => setForm({ ...form, batchId: v })}
            options={batches.map((b) => ({ value: String(b.id), label: b.name }))} />
          <Input label="Admission Date" type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} />
          {!editing && (
            <>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.createLogin}
                  onChange={(e) => setForm({ ...form, createLogin: e.target.checked })} />
                Create student portal login
              </label>
              {form.createLogin && (
                <>
                  <Input label="Login Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  <Input label="Password" type="password" value={form.password} placeholder="Default: student123"
                    onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </>
              )}
            </>
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
