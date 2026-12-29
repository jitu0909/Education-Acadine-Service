"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { PageHeader, Table, TableCell, TableRow, TableActions, tableActionClass, Badge } from "@/components/ui/Table";
import { useConfirm } from "@/hooks/useConfirm";
import { useNotify } from "@/hooks/useNotify";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  applyStatusFilter,
  STATUS_FILTER_OPTIONS,
  statusFilterParam,
  type StatusFilter,
} from "@/lib/statusFilter";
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
import { cn } from "@/lib/utils";
import { api } from "@/services/api";
import type { Teacher } from "@/types";
import { Download, Pencil, Plus, Upload, UserCheck, UserX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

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

function matchesTeacherSearch(teacher: Teacher, query: string): boolean {
  const term = query.toLowerCase();
  const digits = query.replace(/\D/g, "");
  if (teacher.name?.toLowerCase().includes(term)) return true;
  if (teacher.email?.toLowerCase().includes(term)) return true;
  if (teacher.qualification?.toLowerCase().includes(term)) return true;

  const matchesPhone = (phone?: string | null) => {
    if (!phone) return false;
    if (phone.includes(query)) return true;
    if (digits.length >= 4) return phone.replace(/\D/g, "").includes(digits);
    return false;
  };

  return matchesPhone(teacher.mobile);
}

export default function TeachersPage() {
  const { user, loading, authorized } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const { confirm } = useConfirm();
  const notify = useNotify();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const importInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    qualification: "",
    createLogin: false,
    password: "",
  });

  const load = useCallback(async (q = query, status = statusFilter) => {
    try {
      const trimmed = q.trim();
      const all = await api.getTeachers(undefined, statusFilterParam(status));
      let filtered = trimmed
        ? all.filter((teacher) => matchesTeacherSearch(teacher, trimmed))
        : all;
      filtered = applyStatusFilter(filtered, status);
      setTeachers(filtered);
    } catch (err) {
      console.error(err);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    if (user && authorized) load();
  }, [user, authorized, query, statusFilter, load]);

  useEffect(() => {
    if (!user || !authorized) return;
    const trimmed = search.trim();
    const delay = trimmed === "" ? 0 : 350;
    const timer = setTimeout(() => setQuery(trimmed), delay);
    return () => clearTimeout(timer);
  }, [search, user, authorized]);

  const handleSearch = () => setQuery(search.trim());

  const handleDownloadExcel = async () => {
    try {
      await api.downloadTeachersExcel(
        query.trim() || undefined,
        statusFilterParam(statusFilter)
      );
    } catch (err) {
      notify.error("Download failed", getApiErrorMessage(err, "Could not download teachers"));
    }
  };

  const handleImportTeachers = async (file: File | null) => {
    if (!file) return;
    try {
      const result = await api.importTeachers(file);
      const detail =
        result.errors.length > 0 ? `\n\n${result.errors.slice(0, 5).join("\n")}` : "";
      notify.success(
        "Import complete",
        `Imported ${result.importedCount} teacher(s). Skipped ${result.skippedCount}.${detail}`
      );
      load();
    } catch (err) {
      notify.error("Teacher import failed", getApiErrorMessage(err, "Teacher import failed"));
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormErrors({});
    setForm({ name: "", email: "", mobile: "", qualification: "", createLogin: false, password: "" });
    setModalOpen(true);
  };

  const openEdit = (t: Teacher) => {
    setEditing(t);
    setFormErrors({});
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
    if (hasFieldErrors(clientErrors)) {
      notify.warning("Check the form", "Please fix the highlighted fields below.");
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
      notify.success(editing ? "Teacher updated" : "Teacher added");
    } catch (err) {
      setFormErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      notify.error("Failed to save teacher", getApiErrorMessage(err, "Failed to save teacher"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (teacher: Teacher) => {
    if (teacher.status === "INACTIVE") {
      notify.warning("Already deactivated", "This teacher is already inactive.");
      return;
    }
    const ok = await confirm({
      title: "Deactivate teacher?",
      description: `"${teacher.name}" will be marked inactive and login access will be blocked.`,
      confirmLabel: "Deactivate",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await api.deactivateTeacher(teacher.id);
      load();
      notify.success("Teacher deactivated");
    } catch (err) {
      notify.error("Failed to deactivate teacher", getApiErrorMessage(err, "Failed to deactivate teacher"));
    }
  };

  const handleActivate = async (teacher: Teacher) => {
    if (teacher.status === "ACTIVE") {
      notify.warning("Already active", "This teacher is already active.");
      return;
    }
    const ok = await confirm({
      title: "Reactivate teacher?",
      description: `"${teacher.name}" and linked portal login will be restored.`,
      confirmLabel: "Reactivate",
      tone: "default",
    });
    if (!ok) return;
    try {
      await api.activateTeacher(teacher.id);
      load();
      notify.success("Teacher reactivated");
    } catch (err) {
      notify.error("Failed to reactivate teacher", getApiErrorMessage(err, "Failed to reactivate teacher"));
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
            <Button variant="secondary" onClick={handleDownloadExcel}>
              <Download className="mr-2 h-4 w-4" />
              Download Excel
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

      <div className="filter-bar">
        <Input
          className="max-w-md flex-1"
          placeholder="Search by name, email, mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <Select
          label=""
          value={statusFilter}
          onChange={(value) => setStatusFilter(value as StatusFilter)}
          options={[...STATUS_FILTER_OPTIONS]}
        />
        <Button variant="secondary" onClick={handleSearch}>Search</Button>
        {search && (
          <Button variant="secondary" onClick={() => setSearch("")}>
            Clear
          </Button>
        )}
      </div>

      <Table
        headers={["Name", "Email", "Login Email", "Mobile", "Qualification", "Status", "Actions"]}
        isEmpty={teachers.length === 0}
      >
        {teachers.map((t) => (
          <TableRow
            key={t.id}
            className={cn(t.status === "INACTIVE" && "bg-slate-50/80 opacity-80")}
          >
            <TableCell className="font-medium">{t.name}</TableCell>
            <TableCell>{t.email || "—"}</TableCell>
            <TableCell>{t.hasLogin ? t.loginEmail || t.email : "—"}</TableCell>
            <TableCell>{t.mobile || "—"}</TableCell>
            <TableCell>{t.qualification || "—"}</TableCell>
            <TableCell>
              <Badge variant={t.status === "ACTIVE" ? "success" : "default"}>
                {t.status === "ACTIVE" ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell>
              <TableActions>
                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  className={tableActionClass("primary")}
                  title="Edit teacher"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                {t.status === "ACTIVE" ? (
                  <button
                    type="button"
                    onClick={() => handleDeactivate(t)}
                    className={tableActionClass("danger")}
                    title="Deactivate teacher"
                  >
                    <UserX className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleActivate(t)}
                    className={cn(
                      tableActionClass("primary"),
                      "border-emerald-200 bg-emerald-50 px-2 text-[10px] font-semibold text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100"
                    )}
                    title="Reactivate teacher"
                  >
                    <UserCheck className="h-4 w-4" />
                    Reactivate
                  </button>
                )}
              </TableActions>
            </TableCell>
          </TableRow>
        ))}
      </Table>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Teacher" : "Add Teacher"}
        footer={<ModalFooter onCancel={() => setModalOpen(false)} onSubmit={handleSubmit} loading={submitting} />}
      >
        <div className="space-y-4">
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
                allowPasswordToggle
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
                    allowPasswordToggle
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
