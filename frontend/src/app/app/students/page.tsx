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
  FieldErrors,
  firstFieldError,
  getApiErrorMessage,
  getApiFieldErrors,
  hasFieldErrors,
  mergeFieldErrors,
  validateEmail,
  validateMinLength,
  validateMobile,
  formatMobileForApi,
  validateRequired,
} from "@/lib/validation";
import { api } from "@/services/api";
import type { Batch, Student } from "@/types";
import { Pencil, Plus, Upload, Download, UserCheck, UserX, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  applyStatusFilter,
  STATUS_FILTER_OPTIONS,
  statusFilterParam,
  type StatusFilter,
} from "@/lib/statusFilter";
import { useCallback, useEffect, useRef, useState } from "react";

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
  editing: Student | null
): FieldErrors {
  const errors: FieldErrors = {};
  const nameError = validateRequired(form.name, "Name");
  if (nameError) errors.name = nameError;

  const mobileError = validateMobile(form.mobile, "Mobile");
  if (mobileError) errors.mobile = mobileError;

  const parentMobileError = validateRequired(form.parentMobile, "Parent mobile");
  if (parentMobileError) {
    errors.parentMobile = parentMobileError;
  } else {
    const parentMobileFormatError = validateMobile(form.parentMobile, "Parent mobile");
    if (parentMobileFormatError) errors.parentMobile = parentMobileFormatError;
  }

  const parentEmailError = validateEmail(form.parentEmail);
  if (parentEmailError) errors.parentEmail = parentEmailError;

  const needsLoginFields =
    (!editing && form.createLogin) || (editing && !editing.hasLogin && form.createLogin);

  if (needsLoginFields) {
    const emailError = validateEmail(form.email);
    if (emailError) errors.email = emailError;
    if (form.password) {
      const passwordError = validateMinLength(form.password, 6, "Password");
      if (passwordError) errors.password = passwordError;
    }
  }

  if (editing?.hasLogin) {
    const emailError = validateEmail(form.email);
    if (emailError) errors.email = emailError;
    if (form.password.trim()) {
      const passwordError = validateMinLength(form.password, 6, "Password");
      if (passwordError) errors.password = passwordError;
    }
  }

  return errors;
}

function validateParentForm(
  form: { email: string; password: string },
  isUpdate: boolean
): FieldErrors {
  const errors: FieldErrors = {};
  const emailError = validateEmail(form.email);
  if (emailError) errors.email = emailError;
  if (!isUpdate || form.password.trim()) {
    const passwordError = validateMinLength(form.password, 6, "Password");
    if (passwordError) errors.password = passwordError;
  }
  return errors;
}

const STUDENT_PAGE_SIZE = 20;

function matchesStudentSearch(student: Student, query: string): boolean {
  const term = query.toLowerCase();
  const digits = query.replace(/\D/g, "");
  if (student.name?.toLowerCase().includes(term)) return true;

  const matchesPhone = (phone?: string | null) => {
    if (!phone) return false;
    if (phone.includes(query)) return true;
    if (digits.length >= 4) return phone.replace(/\D/g, "").includes(digits);
    return false;
  };

  return matchesPhone(student.mobile) || matchesPhone(student.parentMobile);
}

export default function StudentsPage() {
  const { user, loading, authorized } = useRequireAuth(["INSTITUTE_ADMIN"]);
  const { confirm } = useConfirm();
  const notify = useNotify();
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [parentModalOpen, setParentModalOpen] = useState(false);
  const [parentStudent, setParentStudent] = useState<Student | null>(null);
  const [parentHasLogin, setParentHasLogin] = useState(false);
  const [parentForm, setParentForm] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });
  const [editing, setEditing] = useState<Student | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [parentErrors, setParentErrors] = useState<FieldErrors>({});
  const importInputRef = useRef<HTMLInputElement>(null);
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

  const load = useCallback(async (p = page, q = query, status = statusFilter) => {
    try {
      const trimmed = q.trim();
      const all = await api.getAllStudents();
      let filtered = trimmed
        ? all.filter((student) => matchesStudentSearch(student, trimmed))
        : all;
      filtered = applyStatusFilter(filtered, status);
      const start = p * STUDENT_PAGE_SIZE;
      setStudents(filtered.slice(start, start + STUDENT_PAGE_SIZE));
      setTotalPages(Math.max(1, Math.ceil(filtered.length / STUDENT_PAGE_SIZE)));
      api.getBatches().then(setBatches).catch(console.error);
    } catch (err) {
      console.error(err);
    }
  }, [page, query, statusFilter]);

  useEffect(() => {
    // Wait for role gate — wrong-role users redirect; do not hit admin APIs (clears session on 401).
    if (user && authorized) load(page, query);
  }, [user, authorized, page, query, statusFilter, load]);

  useEffect(() => {
    if (!user || !authorized) return;
    const trimmed = search.trim();
    const delay = trimmed === "" ? 0 : 350;
    const timer = setTimeout(() => {
      setPage(0);
      setQuery(trimmed);
    }, delay);
    return () => clearTimeout(timer);
  }, [search, user, authorized]);

  useEffect(() => {
    if (!user || !authorized) return;
    setPage(0);
  }, [statusFilter, user, authorized]);

  const handleSearch = () => {
    setPage(0);
    setQuery(search.trim());
  };

  const handleDownloadExcel = async () => {
    try {
      await api.downloadStudentsExcel(
        query.trim() || undefined,
        statusFilterParam(statusFilter)
      );
    } catch (err) {
      notify.error("Download failed", getApiErrorMessage(err, "Could not download students"));
    }
  };

  const handleImportStudents = async (file: File | null) => {
    if (!file) return;
    try {
      const result = await api.importStudents(file);
      const detail =
        result.errors.length > 0 ? `\n\n${result.errors.slice(0, 5).join("\n")}` : "";
      notify.success(
        "Import complete",
        `Imported ${result.importedCount} student(s). Skipped ${result.skippedCount}.${detail}`
      );
      load();
    } catch (err) {
      notify.error("Student import failed", getApiErrorMessage(err, "Student import failed"));
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormErrors({});
    setForm({
      name: "", mobile: "", parentMobile: "", parentEmail: "", batchId: "", admissionDate: "",
      email: "", createLogin: false, password: "",
    });
    setModalOpen(true);
  };

  const openEdit = (s: Student) => {
    setEditing(s);
    setFormErrors({});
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
    const clientErrors = validateStudentForm(form, editing);
    setFormErrors(clientErrors);
    if (hasFieldErrors(clientErrors)) {
      notify.warning("Check the form", "Please fix the highlighted fields below.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        mobile: formatMobileForApi(form.mobile),
        parentMobile: formatMobileForApi(form.parentMobile),
        parentEmail: form.parentEmail.trim() || null,
        batchId: form.batchId ? Number(form.batchId) : null,
        admissionDate: form.admissionDate || null,
        email: form.email.trim() || null,
        createLogin: editing ? !editing.hasLogin && form.createLogin : form.createLogin,
        password: form.password || null,
      };
      if (editing) await api.updateStudent(editing.id, payload);
      else await api.createStudent(payload);
      setModalOpen(false);
      load();
      notify.success(editing ? "Student updated" : "Student added");
    } catch (err) {
      setFormErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      notify.error("Failed to save student", getApiErrorMessage(err, "Failed to save student"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (student: Student) => {
    if (student.status === "INACTIVE") {
      notify.warning("Already deactivated", "This student is already inactive.");
      return;
    }
    const ok = await confirm({
      title: "Deactivate student?",
      description:
        `"${student.name}" and linked portal logins will be blocked. Records are kept — status will show as Inactive.`,
      confirmLabel: "Deactivate",
      tone: "danger",
    });
    if (!ok) return;
    try {
      await api.deactivateStudent(student.id);
      setStudents((prev) =>
        prev.map((s) =>
          s.id === student.id
            ? {
                ...s,
                status: "INACTIVE",
                batchId: undefined,
                batchName: undefined,
                enrolledBatchIds: [],
                enrolledBatchNames: [],
              }
            : s
        )
      );
      load();
      notify.success("Student deactivated", `${student.name} is now inactive and removed from their batch.`);
    } catch (err) {
      notify.error("Failed to deactivate student", getApiErrorMessage(err, "Failed to deactivate student"));
    }
  };

  const handleActivate = async (student: Student) => {
    if (student.status === "ACTIVE") {
      notify.warning("Already active", "This student is already active.");
      return;
    }
    const ok = await confirm({
      title: "Reactivate student?",
      description:
        `"${student.name}" and linked student login will be restored. Assign a batch again from Edit if needed.`,
      confirmLabel: "Reactivate",
      tone: "default",
    });
    if (!ok) return;
    try {
      await api.activateStudent(student.id);
      load();
      notify.success("Student reactivated", `${student.name} is active again. Portal login is restored.`);
    } catch (err) {
      notify.error("Failed to reactivate student", getApiErrorMessage(err, "Failed to reactivate student"));
    }
  };

  const handlePermanentDelete = async (id: number, name: string) => {
    const ok = await confirm({
      title: "Permanently delete student?",
      description: `"${name}" and all related records will be removed forever. This cannot be undone.`,
      confirmLabel: "Delete permanently",
      tone: "danger",
      confirmText: "DELETE",
      confirmTextLabel: 'Type DELETE to confirm permanent deletion',
    });
    if (!ok) return;
    try {
      await api.permanentDeleteStudent(id);
      load();
      notify.success("Student deleted permanently");
    } catch (err) {
      notify.error("Failed to delete student", getApiErrorMessage(err, "Failed to delete student"));
    }
  };

  const openParentLogin = async (s: Student) => {
    setParentStudent(s);
    setParentErrors({});
    const hasLogin = !!s.hasParentLogin;
    setParentHasLogin(hasLogin);
    setParentForm(
      hasLogin
        ? {
            email: s.parentLoginEmail || "",
            password: "",
            firstName: s.parentFirstName || "",
            lastName: s.parentLastName || "",
          }
        : { email: "", password: "", firstName: "", lastName: "" }
    );
    setParentModalOpen(true);
    try {
      const existing = await api.getParentLogin(s.id);
      setParentHasLogin(existing.exists);
      if (existing.exists) {
        setParentForm({
          email: existing.email || "",
          password: "",
          firstName: existing.firstName || "",
          lastName: existing.lastName || "",
        });
      }
    } catch (err) {
      notify.error("Could not load parent login", getApiErrorMessage(err, "Could not load parent login"));
    }
  };

  const handleParentLogin = async () => {
    if (!parentStudent) return;

    const clientErrors = validateParentForm(parentForm, parentHasLogin);
    setParentErrors(clientErrors);
    if (hasFieldErrors(clientErrors)) {
      notify.warning("Check the form", firstFieldError(clientErrors) || "Please fix the highlighted fields below.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        email: parentForm.email.trim(),
        password: parentForm.password || undefined,
        firstName: parentForm.firstName.trim() || "Parent",
        lastName: parentForm.lastName.trim(),
      };
      if (parentHasLogin) {
        await api.updateParentLogin(parentStudent.id, payload);
      } else {
        await api.createParentLogin(parentStudent.id, payload);
      }
      setParentModalOpen(false);
      load();
      notify.success(parentHasLogin ? "Parent login updated" : "Parent login created");
    } catch (err) {
      setParentErrors(mergeFieldErrors({}, getApiFieldErrors(err)));
      notify.error("Failed to save parent login", getApiErrorMessage(err, "Failed to save parent login"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

  const showStudentLoginFields =
    !editing || (editing && !editing.hasLogin);

  return (
    <DashboardLayout title="Students">
      <PageHeader
        iconKey="students"
        title="Students"
        description="Manage student records and portal logins"
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => api.downloadImportTemplate("students")}>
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
              Add Student
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept=".csv,.xlsx,.xls,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(e) => {
                handleImportStudents(e.target.files?.[0] ?? null);
                e.target.value = "";
              }}
            />
          </div>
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
        <Select
          label=""
          value={statusFilter}
          onChange={(value) => setStatusFilter(value as StatusFilter)}
          options={[...STATUS_FILTER_OPTIONS]}
        />
        <Button variant="secondary" onClick={handleSearch}>Search</Button>
        {search && (
          <Button
            variant="secondary"
            onClick={() => setSearch("")}
          >
            Clear
          </Button>
        )}
      </div>

      <Table
        headers={["Name", "Mobile", "Batch", "Status", "Login", "Actions"]}
        isEmpty={students.length === 0}
      >
        {students.map((s) => (
          <TableRow
            key={s.id}
            className={cn(s.status === "INACTIVE" && "bg-slate-50/80 opacity-80")}
          >
            <TableCell className="font-medium">{s.name}</TableCell>
            <TableCell>{s.mobile || "—"}</TableCell>
            <TableCell>{s.batchName || "—"}</TableCell>
            <TableCell>
              <Badge variant={s.status === "ACTIVE" ? "success" : "default"}>
                {s.status === "ACTIVE" ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell>{s.hasLogin ? s.loginEmail : "—"}</TableCell>
            <TableCell>
              <TableActions>
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className={tableActionClass("primary")}
                  title="Edit student"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openParentLogin(s)}
                  className={cn(
                    tableActionClass("primary"),
                    s.hasParentLogin &&
                      "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100"
                  )}
                  title={s.hasParentLogin ? "Edit parent login" : "Create parent login"}
                >
                  <Users className="h-4 w-4" />
                </button>
                {s.status === "ACTIVE" ? (
                  <button
                    type="button"
                    onClick={() => handleDeactivate(s)}
                    className={tableActionClass("danger")}
                    title="Deactivate student"
                  >
                    <UserX className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleActivate(s)}
                    className={cn(
                      tableActionClass("primary"),
                      "border-emerald-200 bg-emerald-50 px-2 text-[10px] font-semibold text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100"
                    )}
                    title="Reactivate student"
                  >
                    <UserCheck className="h-4 w-4" />
                    Reactivate
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handlePermanentDelete(s.id, s.name)}
                  className={cn(tableActionClass("danger"), "text-[10px]")}
                  title="Permanently delete student"
                >
                  Delete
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
            placeholder="10-digit mobile number"
            error={formErrors.mobile}
          />
          <Input
            label="Parent Mobile *"
            value={form.parentMobile}
            onChange={(e) => setForm({ ...form, parentMobile: e.target.value })}
            placeholder="10-digit number for SMS alerts"
            error={formErrors.parentMobile}
          />
          <Input
            label="Parent Email *"
            type="email"
            value={form.parentEmail}
            onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
            placeholder="For result & attendance email alerts"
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
          {editing && (
            <Input
              label="Student ID"
              value={String(editing.id)}
              readOnly
              disabled
            />
          )}
          {editing?.hasLogin && (
            <>
              <Input
                label="Login email *"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                error={formErrors.email}
              />
              <Input
                label="New password"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Leave blank to keep current password"
                error={formErrors.password}
                allowPasswordToggle
              />
              <p className="text-xs text-muted-foreground">
                As institute admin you can reset this login without the current password. Default is
                student123 if never changed.
              </p>
            </>
          )}
          {showStudentLoginFields && (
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
                    allowPasswordToggle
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
        title={parentStudent ? `Parent login for ${parentStudent.name}` : "Parent login"}
        footer={
          <ModalFooter
            onCancel={() => setParentModalOpen(false)}
            onSubmit={handleParentLogin}
            loading={submitting}
            submitLabel={parentHasLogin ? "Save parent login" : "Create login"}
          />
        }
      >
        <div className="space-y-4">
          <Input
            label="Parent email *"
            type="email"
            value={parentForm.email}
            onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
            placeholder="parent@example.com"
            error={parentErrors.email}
          />
          <Input
            label={parentHasLogin ? "New password (leave blank to keep current)" : "Password *"}
            type="password"
            value={parentForm.password}
            onChange={(e) => setParentForm({ ...parentForm, password: e.target.value })}
            placeholder={parentHasLogin ? "Leave blank to keep current password" : ""}
            error={parentErrors.password}
            allowPasswordToggle
          />
          <Input
            label="First name"
            value={parentForm.firstName}
            onChange={(e) => setParentForm({ ...parentForm, firstName: e.target.value })}
            placeholder="Parent"
          />
          <Input
            label="Last name"
            value={parentForm.lastName}
            onChange={(e) => setParentForm({ ...parentForm, lastName: e.target.value })}
            placeholder=""
          />
        </div>
      </Modal>
    </DashboardLayout>
  );
}
