"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter } from "@/components/ui/Modal";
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
  validateRequired,
} from "@/lib/validation";
import { api } from "@/services/api";
import type { Teacher } from "@/types";
import { Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function validateTeacherForm(
  form: {
    name: string;
    email: string;
    createLogin: boolean;
    password: string;
  },
  editing: Teacher | null
): FieldErrors {
  const errors: FieldErrors = {};
  const nameError = validateRequired(form.name, "Name");
  if (nameError) errors.name = nameError;

  const needsLoginFields =
    (!editing && form.createLogin) || (editing && !editing.hasLogin && form.createLogin);

  if (needsLoginFields) {
    const emailError = validateEmail(form.email);
    if (emailError) errors.email = emailError;
    if (form.password.trim()) {
      const passwordError = validateMinLength(form.password, 6, "Password");
      if (passwordError) errors.password = passwordError;
    }
  }

  if (editing?.hasLogin && form.password.trim()) {
    const passwordError = validateMinLength(form.password, 6, "Password");
    if (passwordError) errors.password = passwordError;
  }

  return errors;
}

export default function TeachersPage() {
  const { user, loading } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [formMessage, setFormMessage] = useState("");
  const importInputRef = useRef<HTMLInputElement>(null);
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

  const handleImportTeachers = async (file: File | null) => {
    if (!file) return;
    try {
      const result = await api.importTeachers(file);
      const detail =
        result.errors.length > 0 ? `\n\n${result.errors.slice(0, 5).join("\n")}` : "";
      alert(`Imported ${result.importedCount} teacher(s). Skipped ${result.skippedCount}.${detail}`);
      load();
    } catch (err) {
      alert(getApiErrorMessage(err, "Teacher import failed"));
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormErrors({});
    setFormMessage("");
    setForm({ name: "", email: "", mobile: "", qualification: "", createLogin: false, password: "" });
    setModalOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditing(t);
    setFormErrors({});
    setFormMessage("");
    setForm({
      name: t.name,
      email: t.email || t.loginEmail || "",
      mobile: t.mobile || "",
      qualification: t.qualification || "",
      createLogin: false,
      password: "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    const clientErrors = validateTeacherForm(form, editing);
    setFormErrors(clientErrors);
    setFormMessage("");
    if (hasFieldErrors(clientErrors)) {
      setFormMessage("Please fix the highlighted fields below");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim() || null,
        mobile: form.mobile.trim() || null,
        qualification: form.qualification.trim() || null,
        createLogin: editing ? !editing.hasLogin && form.createLogin : form.createLogin,
        password: form.password || null,
      };
      if (editing) await api.updateTeacher(editing.id, payload);
      else await api.createTeacher(payload);
      setModalOpen(false);
      load();
    } catch (err) {
      setFormErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      setFormMessage(getApiErrorMessage(err, "Failed to save teacher"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  const showLoginFields = !editing || (editing && !editing.hasLogin);

  return (
    <DashboardLayout title="Teachers">
      <PageHeader
        iconKey="teachers"
        title="Teachers"
        description="Manage teaching staff"
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => api.downloadImportTemplate("teachers")}>
              Template
            </Button>
            <Button variant="secondary" onClick={() => importInputRef.current?.click()}>
              <Upload className="mr-2 h-4 w-4" />
              Import Excel
            </Button>
            <Button onClick={openCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Add Teacher
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              className="hidden"
              onChange={(e) => {
                handleImportTeachers(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
          </div>
        }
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
                <button onClick={() => openEdit(t)} className={tableActionClass("primary")} title="Edit teacher">
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={async () => {
                    if (confirm(`Deactivate teacher "${t.name}"? Login access will be blocked.`)) {
                      await api.deleteTeacher(t.id);
                      load();
                    }
                  }}
                  className={tableActionClass("danger")}
                  title="Deactivate teacher"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </TableActions>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Teacher" : "Add Teacher"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSubmit={handleSubmit} loading={submitting} />}>
        <div className="space-y-4">
          <FormAlert message={formMessage} />
          <Input
            label="Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={formErrors.name}
          />
          <Input
            label="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={formErrors.email}
          />
          <Input label="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
          <Input
            label="Qualification"
            value={form.qualification}
            onChange={(e) => setForm({ ...form, qualification: e.target.value })}
          />
          {editing?.hasLogin && (
            <>
              <p className="text-sm text-muted-foreground">
                Portal login: {editing.loginEmail || editing.email}
              </p>
              <Input
                label="Reset password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Leave blank to keep current password"
                error={formErrors.password}
              />
            </>
          )}
          {showLoginFields && (
            <>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.createLogin}
                  onChange={(e) => setForm({ ...form, createLogin: e.target.checked })}
                />
                Create teacher portal login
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
                    placeholder="Default: teacher123"
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    error={formErrors.password}
                  />
                </>
              )}
            </>
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
}
