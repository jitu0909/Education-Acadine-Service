"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow, TableActions, tableActionClass } from "@/components/ui/Table";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  FieldErrors,
  getApiErrorMessage,
  getApiFieldErrors,
  hasFieldErrors,
  mergeFieldErrors,
  validateEmail,
  validateMinLength,
  validateMobile,
  validateRequired,
} from "@/lib/validation";
import { api } from "@/services/api";
import type { Batch, Student } from "@/types";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { useEffect, useState } from "react";

function validateStudentForm(
  form: {
    name: string;
    mobile: string;
    parentMobile: string;
    parentEmail: string;
    email: string;
    createLogin: boolean;
    password: string;
  },
  editing: boolean
): FieldErrors {
  const errors: FieldErrors = {};
  const nameError = validateRequired(form.name, "Name");
  if (nameError) errors.name = nameError;

  const mobileError = validateMobile(form.mobile, "Mobile");
  if (mobileError) errors.mobile = mobileError;

  const parentMobileError = validateMobile(form.parentMobile, "Parent mobile");
  if (parentMobileError) errors.parentMobile = parentMobileError;

  if (form.parentEmail.trim()) {
    const parentEmailError = validateEmail(form.parentEmail);
    if (parentEmailError) errors.parentEmail = parentEmailError;
  }

  if (!editing && form.createLogin) {
    const emailError = validateEmail(form.email);
    if (emailError) errors.email = emailError;
    if (form.password) {
      const passwordError = validateMinLength(form.password, 6, "Password");
      if (passwordError) errors.password = passwordError;
    }
  }

  return errors;
}

function validateParentForm(form: {
  email: string;
  password: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const emailError = validateEmail(form.email);
  if (emailError) errors.email = emailError;
  const passwordError = validateMinLength(form.password, 6, "Password");
  if (passwordError) errors.password = passwordError;
  return errors;
}

export default function StudentsPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [parentModalOpen, setParentModalOpen] = useState(false);
  const [parentStudent, setParentStudent] = useState<Student | null>(null);
  const [parentForm, setParentForm] = useState({
    email: "",
    password: "parent123",
    firstName: "Parent",
    lastName: "",
  });
  const [editing, setEditing] = useState<Student | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [formMessage, setFormMessage] = useState("");
  const [parentErrors, setParentErrors] = useState<FieldErrors>({});
  const [parentMessage, setParentMessage] = useState("");
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    parentMobile: "",
    parentEmail: "",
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
    setFormErrors({});
    setFormMessage("");
    setForm({
      name: "", mobile: "", parentMobile: "", parentEmail: "", batchId: "", admissionDate: "",
      email: "", createLogin: false, password: "",
    });
    setModalOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setFormErrors({});
    setFormMessage("");
    setForm({
      name: s.name,
      mobile: s.mobile || "",
      parentMobile: s.parentMobile || "",
      parentEmail: s.parentEmail || "",
      batchId: s.batchId ? String(s.batchId) : "",
      admissionDate: s.admissionDate || "",
      email: s.loginEmail || "",
      createLogin: false,
      password: "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const clientErrors = validateStudentForm(form, Boolean(editing));
    setFormErrors(clientErrors);
    setFormMessage("");
    if (hasFieldErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        mobile: form.mobile.trim() || null,
        parentMobile: form.parentMobile.trim() || null,
        parentEmail: form.parentEmail.trim() || null,
        batchId: form.batchId ? Number(form.batchId) : null,
        admissionDate: form.admissionDate || null,
        email: form.email.trim() || null,
        createLogin: !editing && form.createLogin,
        password: form.password || null,
      };
      if (editing) await api.updateStudent(editing.id, payload);
      else await api.createStudent(payload);
      setModalOpen(false);
      load();
    } catch (err) {
      setFormErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setFormMessage(getApiErrorMessage(err, "Failed to save student"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Deactivate this student?")) return;
    await api.deleteStudent(id);
    load();
  };

  const openParentLogin = (s: Student) => {
    setParentStudent(s);
    setParentErrors({});
    setParentMessage("");
    setParentForm({
      email: "",
      password: "parent123",
      firstName: "Parent",
      lastName: s.name.split(" ").slice(-1)[0] || "",
    });
    setParentModalOpen(true);
  };

  const handleParentLogin = async () => {
    if (!parentStudent) return;

    const clientErrors = validateParentForm(parentForm);
    setParentErrors(clientErrors);
    setParentMessage("");
    if (hasFieldErrors(clientErrors)) return;

    setSubmitting(true);
    try {
      await api.createParentLogin(parentStudent.id, {
        email: parentForm.email.trim(),
        password: parentForm.password,
        firstName: parentForm.firstName.trim() || "Parent",
        lastName: parentForm.lastName.trim(),
      });
      setParentModalOpen(false);
      setParentMessage("");
    } catch (err) {
      setParentErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setParentMessage(getApiErrorMessage(err, "Failed to create parent login"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  return (
    <DashboardLayout title="Students">
      <PageHeader
        iconKey="students"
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
                <button onClick={() => openParentLogin(s)} className={tableActionClass("primary")} title="Create parent login">
                  <Users className="h-4 w-4" />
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
          <FormAlert message={formMessage} />
          <Input
            label="Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={formErrors.name}
          />
          <Input
            label="Mobile"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            error={formErrors.mobile}
          />
          <Input
            label="Parent Mobile"
            value={form.parentMobile}
            onChange={(e) => setForm({ ...form, parentMobile: e.target.value })}
            placeholder="Required for absent SMS alerts"
            error={formErrors.parentMobile}
          />
          <Input
            label="Parent Email"
            type="email"
            value={form.parentEmail}
            onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
            placeholder="Required for result & absent email alerts"
            error={formErrors.parentEmail}
          />
          <Select
            label="Batch"
            value={form.batchId}
            onChange={(v) => setForm({ ...form, batchId: v })}
            options={batches.map((b) => ({ value: String(b.id), label: b.name }))}
          />
          <Input
            label="Admission Date"
            type="date"
            value={form.admissionDate}
            onChange={(e) => setForm({ ...form, admissionDate: e.target.value })}
          />
          {!editing && (
            <>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.createLogin}
                  onChange={(e) => setForm({ ...form, createLogin: e.target.checked })}
                />
                Create student portal login
              </label>
              {form.createLogin && (
                <>
                  <Input
                    label="Login Email *"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    error={formErrors.email}
                  />
                  <Input
                    label="Password"
                    type="password"
                    value={form.password}
                    placeholder="Default: student123"
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    error={formErrors.password}
                  />
                </>
              )}
            </>
          )}
        </div>
      </Modal>

      <Modal
        open={parentModalOpen}
        onClose={() => setParentModalOpen(false)}
        title={parentStudent ? `Parent login for ${parentStudent.name}` : "Create parent login"}
        footer={
          <ModalFooter
            onCancel={() => setParentModalOpen(false)}
            onSubmit={handleParentLogin}
            loading={submitting}
            submitLabel="Create login"
          />
        }
      >
        <div className="space-y-4">
          <FormAlert message={parentMessage} />
          <Input
            label="Parent email *"
            type="email"
            value={parentForm.email}
            onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
            placeholder="parent@example.com"
            error={parentErrors.email}
          />
          <Input
            label="Password *"
            type="password"
            value={parentForm.password}
            onChange={(e) => setParentForm({ ...parentForm, password: e.target.value })}
            error={parentErrors.password}
          />
          <Input
            label="First name"
            value={parentForm.firstName}
            onChange={(e) => setParentForm({ ...parentForm, firstName: e.target.value })}
          />
          <Input
            label="Last name"
            value={parentForm.lastName}
            onChange={(e) => setParentForm({ ...parentForm, lastName: e.target.value })}
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
