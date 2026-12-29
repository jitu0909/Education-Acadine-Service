"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { FormAlert } from "@/components/ui/FormAlert";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { useNotify } from "@/hooks/useNotify";
import {
  FieldErrors,
  firstFieldError,
  getApiErrorMessage,
  hasFieldErrors,
  validatePositiveNumber,
  validateRequired,
} from "@/lib/validation";
import { api } from "@/services/api";
import type { FeePayment, RecurringFeePlan, Student, StudentFee } from "@/types";
import { CalendarClock, IndianRupee, Pencil, Plus, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function statusVariant(status: string) {
  if (status === "PAID") return "success" as const;
  if (status === "PARTIAL") return "warning" as const;
  return "default" as const;
}

export default function FeesPage() {
  const { user, loading } = useAuth();
  const notify = useNotify();
  const router = useRouter();
  const isAdmin = user?.role === "INSTITUTE_ADMIN";
  const canViewFees = user?.role === "INSTITUTE_ADMIN" || user?.role === "STUDENT";
  const [fees, setFees] = useState<StudentFee[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [paymentsOpen, setPaymentsOpen] = useState(false);
  const [recurringOpen, setRecurringOpen] = useState(false);
  const [recurringPlans, setRecurringPlans] = useState<RecurringFeePlan[]>([]);
  const [generatingMonthly, setGeneratingMonthly] = useState(false);
  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [assignForm, setAssignForm] = useState({
    studentId: "",
    title: "",
    amount: "",
    dueDate: "",
  });
  const [editForm, setEditForm] = useState({
    title: "",
    amount: "",
    dueDate: "",
  });
  const [payForm, setPayForm] = useState({
    amount: "",
    paymentMethod: "CASH",
    transactionRef: "",
  });
  const [recurringForm, setRecurringForm] = useState({
    applyToAllStudents: true,
    selectedStudentIds: [] as number[],
    title: "",
    amount: "",
    dueDayOfMonth: "5",
  });
  const [assignErrors, setAssignErrors] = useState<FieldErrors>({});
  const [editErrors, setEditErrors] = useState<FieldErrors>({});
  const [payErrors, setPayErrors] = useState<FieldErrors>({});
  const [recurringErrors, setRecurringErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    // Parents see fees on my-child; teachers have no fee portal.
    if (!canViewFees) {
      router.replace(user.role === "PARENT" ? "/app/my-child" : "/app");
    }
  }, [user, loading, router, canViewFees]);

  const load = () =>
    api.getFees().then(setFees).catch((err) => {
      notify.error("Failed to load fees", getApiErrorMessage(err, "Failed to load fees"));
    });

  const loadRecurringPlans = () =>
    api.getRecurringFeePlans().then(setRecurringPlans).catch(console.error);

  useEffect(() => {
    if (user && canViewFees) {
      load();
      if (isAdmin) {
        api.getStudents().then((r) => setStudents(r.content)).catch(console.error);
        loadRecurringPlans();
      }
    }
  }, [user, isAdmin, canViewFees]);

  const openAssign = () => {
    setAssignForm({ studentId: "", title: "", amount: "", dueDate: "" });
    setAssignErrors({});
    setAssignOpen(true);
  };

  const openRecurring = () => {
    setRecurringForm({
      applyToAllStudents: true,
      selectedStudentIds: [],
      title: "Monthly tuition",
      amount: "",
      dueDayOfMonth: "5",
    });
    setRecurringErrors({});
    setRecurringOpen(true);
  };

  const toggleRecurringStudent = (studentId: number) => {
    setRecurringForm((prev) => ({
      ...prev,
      selectedStudentIds: prev.selectedStudentIds.includes(studentId)
        ? prev.selectedStudentIds.filter((id) => id !== studentId)
        : [...prev.selectedStudentIds, studentId],
    }));
  };

  const openEdit = (fee: StudentFee) => {
    setSelectedFee(fee);
    setEditForm({
      title: fee.title,
      amount: String(fee.amount),
      dueDate: fee.dueDate || "",
    });
    setEditErrors({});
    setEditOpen(true);
  };

  const openPay = (fee: StudentFee) => {
    setSelectedFee(fee);
    setPayForm({
      amount: String(fee.balanceDue),
      paymentMethod: "CASH",
      transactionRef: "",
    });
    setPayErrors({});
    setPayOpen(true);
  };

  const openPayments = async (fee: StudentFee) => {
    setSelectedFee(fee);
    setPaymentsOpen(true);
    try {
      const rows = await api.getFeePayments(fee.id);
      setPayments(rows);
    } catch (err) {
      notify.error("Failed to load payments", err instanceof Error ? err.message : "Failed to load payments");
      setPayments([]);
    }
  };

  const handleAssign = async () => {
    const errors: FieldErrors = {};
    if (!assignForm.studentId) errors.studentId = "Student is required";
    const titleError = validateRequired(assignForm.title, "Fee title");
    if (titleError) errors.title = titleError;
    const amountError = validatePositiveNumber(assignForm.amount, "Amount");
    if (amountError) errors.amount = amountError;
    setAssignErrors(errors);
    if (hasFieldErrors(errors)) {
      notify.warning("Check the form", firstFieldError(errors) || "Fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      await api.createFee({
        studentId: Number(assignForm.studentId),
        title: assignForm.title.trim(),
        amount: Number(assignForm.amount),
        dueDate: assignForm.dueDate || null,
      });
      setAssignOpen(false);
      load();
      notify.success("Fee assigned");
    } catch (err) {
      notify.error("Failed to assign fee", getApiErrorMessage(err, "Failed to assign fee"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedFee) return;
    const errors: FieldErrors = {};
    const titleError = validateRequired(editForm.title, "Fee title");
    if (titleError) errors.title = titleError;
    const amountError = validatePositiveNumber(editForm.amount, "Amount");
    if (amountError) errors.amount = amountError;
    setEditErrors(errors);
    if (hasFieldErrors(errors)) {
      notify.warning("Check the form", firstFieldError(errors) || "Fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      await api.updateFee(selectedFee.id, {
        studentId: selectedFee.studentId,
        title: editForm.title.trim(),
        amount: Number(editForm.amount),
        dueDate: editForm.dueDate || null,
      });
      setEditOpen(false);
      load();
      notify.success("Fee updated");
    } catch (err) {
      notify.error("Failed to update fee", getApiErrorMessage(err, "Failed to update fee"));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePay = async () => {
    if (!selectedFee) return;
    const errors: FieldErrors = {};
    const amountError = validatePositiveNumber(payForm.amount, "Amount");
    if (amountError) errors.amount = amountError;
    else if (Number(payForm.amount) > selectedFee.balanceDue) {
      errors.amount = `Amount cannot exceed balance due (Rs ${selectedFee.balanceDue})`;
    }
    setPayErrors(errors);
    if (hasFieldErrors(errors)) {
      notify.warning("Check the form", firstFieldError(errors) || "Fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      await api.recordFeePayment(selectedFee.id, {
        amount: Number(payForm.amount),
        paymentMethod: payForm.paymentMethod,
        transactionRef: payForm.transactionRef || null,
      });
      setPayOpen(false);
      load();
      notify.success("Payment recorded");
    } catch (err) {
      notify.error("Failed to record payment", getApiErrorMessage(err, "Failed to record payment"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecurring = async () => {
    const errors: FieldErrors = {};
    const titleError = validateRequired(recurringForm.title, "Plan title");
    if (titleError) errors.title = titleError;
    const amountError = validatePositiveNumber(recurringForm.amount, "Amount");
    if (amountError) errors.amount = amountError;
    const dueDay = Number(recurringForm.dueDayOfMonth);
    if (!recurringForm.dueDayOfMonth || Number.isNaN(dueDay) || dueDay < 1 || dueDay > 28) {
      errors.dueDayOfMonth = "Due day must be between 1 and 28";
    }
    if (!recurringForm.applyToAllStudents && recurringForm.selectedStudentIds.length === 0) {
      errors.students = "Choose at least one student for this recurring plan";
    }
    setRecurringErrors(errors);
    if (hasFieldErrors(errors)) {
      notify.warning("Check the form", firstFieldError(errors) || "Fix the highlighted fields");
      return;
    }

    setSubmitting(true);
    try {
      await api.createRecurringFeePlan({
        title: recurringForm.title.trim(),
        amount: Number(recurringForm.amount),
        dueDayOfMonth: Number(recurringForm.dueDayOfMonth),
        applyToAllStudents: recurringForm.applyToAllStudents,
        studentIds: recurringForm.applyToAllStudents ? null : recurringForm.selectedStudentIds,
      });
      setRecurringOpen(false);
      loadRecurringPlans();
      notify.success("Recurring plan saved");
    } catch (err) {
      notify.error(
        "Failed to save recurring plan",
        getApiErrorMessage(err, "Failed to save recurring plan")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateMonthly = async () => {
    setGeneratingMonthly(true);
    try {
      const result = await api.generateMonthlyFees();
      notify.success(
        result.feesCreated > 0 ? "Monthly fees generated" : "No new fees this month",
        result.feesCreated > 0
          ? `Generated ${result.feesCreated} fee(s) for ${result.period}.`
          : `No new fees for ${result.period} — plans may already be generated this month.`
      );
      load();
      loadRecurringPlans();
    } catch (err) {
      notify.error(
        "Failed to generate monthly fees",
        getApiErrorMessage(err, "Failed to generate monthly fees")
      );
    } finally {
      setGeneratingMonthly(false);
    }
  };

  if (loading || !user || !canViewFees) return <AuthLoadingScreen />;

  const pendingTotal = fees
    .filter((f) => f.status === "PENDING" || f.status === "PARTIAL")
    .reduce((sum, f) => sum + f.balanceDue, 0);

  return (
    <DashboardLayout title="Fees">
      <PageHeader
        iconKey="fees"
        title={isAdmin ? "Fees & Payments" : "My Fees"}
        description={
          isAdmin
            ? "Assign fees, set up monthly recurring plans, and record manual payments"
            : "View your fee assignments and payment status"
        }
        action={
          isAdmin ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={handleGenerateMonthly} disabled={generatingMonthly}>
                <RefreshCw className={`mr-2 h-4 w-4 ${generatingMonthly ? "animate-spin" : ""}`} />
                Generate This Month
              </Button>
              <Button variant="secondary" onClick={openRecurring}>
                <CalendarClock className="mr-2 h-4 w-4" />
                Monthly Plan
              </Button>
              <Button onClick={openAssign}>
                <Plus className="mr-2 h-4 w-4" />
                Assign Fee
              </Button>
            </div>
          ) : undefined
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="warning">{fees.filter((f) => f.status !== "PAID").length} Open</Badge>
        <Badge variant="success">{fees.filter((f) => f.status === "PAID").length} Paid</Badge>
        <Badge variant="default">{fees.filter((f) => f.overdue).length} Overdue</Badge>
        <Badge variant="default">
          <IndianRupee className="mr-1 inline h-3 w-3" />
          Pending: Rs {pendingTotal.toFixed(0)}
        </Badge>
      </div>

      {isAdmin && (
        <div className="mb-6 rounded-lg border bg-card p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-medium">Monthly recurring plans</h3>
              <p className="text-sm text-muted-foreground">
                Fees auto-generate on the 1st of each month. Use &quot;Generate This Month&quot; to run now.
              </p>
            </div>
          </div>
          {recurringPlans.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recurring plans yet.</p>
          ) : (
            <Table
              headers={["Student", "Title", "Amount", "Due day", "Last generated"]}
              isEmpty={false}
            >
              {recurringPlans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell>{plan.studentName || "All students"}</TableCell>
                  <TableCell>{plan.title}</TableCell>
                  <TableCell>Rs {plan.amount}</TableCell>
                  <TableCell>{plan.dueDayOfMonth}</TableCell>
                  <TableCell>{plan.lastGeneratedPeriod || "—"}</TableCell>
                </TableRow>
              ))}
            </Table>
          )}
        </div>
      )}

      <Table
        headers={
          isAdmin
            ? ["Student", "Title", "Amount", "Paid", "Balance", "Due", "Status", "Actions"]
            : ["Title", "Amount", "Paid", "Balance", "Due", "Status"]
        }
        isEmpty={fees.length === 0}
        emptyMessage={isAdmin ? "No fees assigned yet" : "No fees assigned to you"}
      >
        {fees.map((fee) => (
          <TableRow key={fee.id}>
            {isAdmin && <TableCell className="font-medium">{fee.studentName || "—"}</TableCell>}
            <TableCell>{fee.title}</TableCell>
            <TableCell>Rs {fee.amount}</TableCell>
            <TableCell>Rs {fee.paidAmount}</TableCell>
            <TableCell>Rs {fee.balanceDue}</TableCell>
            <TableCell>{fee.dueDate || "—"}</TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                <Badge variant={statusVariant(fee.status)}>{fee.status}</Badge>
                {fee.overdue && <Badge variant="default">Overdue</Badge>}
                {fee.dueSoon && !fee.overdue && fee.status !== "PAID" && (
                  <Badge variant="warning">Due soon</Badge>
                )}
              </div>
            </TableCell>
            {isAdmin && (
              <TableCell>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(fee)}>
                    <Pencil className="mr-1 h-3 w-3" />
                    Edit
                  </Button>
                  {fee.status !== "PAID" && (
                    <Button size="sm" variant="secondary" onClick={() => openPay(fee)}>
                      Record Payment
                    </Button>
                  )}
                  {(fee.status === "PAID" || fee.status === "PARTIAL") && (
                    <Button size="sm" variant="ghost" onClick={() => openPayments(fee)}>
                      View Payments
                    </Button>
                  )}
                </div>
              </TableCell>
            )}
          </TableRow>
        ))}
      </Table>

      {isAdmin && (
        <>
          <Modal
            open={assignOpen}
            onClose={() => setAssignOpen(false)}
            title="Assign Fee to Student"
            footer={
              <ModalFooter
                onCancel={() => setAssignOpen(false)}
                onSubmit={handleAssign}
                loading={submitting}
                submitLabel="Assign Fee"
              />
            }
          >
            <div className="space-y-4">
              <FormAlert message={firstFieldError(assignErrors) || undefined} />
              <Select
                label="Student"
                value={assignForm.studentId}
                onChange={(v) => setAssignForm({ ...assignForm, studentId: v })}
                options={students.map((s) => ({ value: String(s.id), label: s.name }))}
                placeholder="Select student"
                error={assignErrors.studentId}
              />
              <Input
                label="Fee Title"
                value={assignForm.title}
                onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
                placeholder="Monthly tuition — March"
                error={assignErrors.title}
              />
              <Input
                label="Amount (Rs)"
                type="number"
                value={assignForm.amount}
                onChange={(e) => setAssignForm({ ...assignForm, amount: e.target.value })}
                error={assignErrors.amount}
              />
              <Input
                label="Due Date"
                type="date"
                value={assignForm.dueDate}
                onChange={(e) => setAssignForm({ ...assignForm, dueDate: e.target.value })}
              />
            </div>
          </Modal>

          <Modal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            title={`Edit Fee — ${selectedFee?.title ?? ""}`}
            footer={
              <ModalFooter
                onCancel={() => setEditOpen(false)}
                onSubmit={handleEdit}
                loading={submitting}
                submitLabel="Save Changes"
              />
            }
          >
            <div className="space-y-4">
              <FormAlert message={firstFieldError(editErrors) || undefined} />
              <Input
                label="Fee Title"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                error={editErrors.title}
              />
              <Input
                label="Amount (Rs)"
                type="number"
                value={editForm.amount}
                onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                error={editErrors.amount}
              />
              <Input
                label="Due Date"
                type="date"
                value={editForm.dueDate}
                onChange={(e) => setEditForm({ ...editForm, dueDate: e.target.value })}
              />
            </div>
          </Modal>

          <Modal
            open={payOpen}
            onClose={() => setPayOpen(false)}
            title={`Record Payment — ${selectedFee?.title}`}
            footer={
              <ModalFooter
                onCancel={() => setPayOpen(false)}
                onSubmit={handlePay}
                loading={submitting}
                submitLabel="Record Payment"
              />
            }
          >
            <div className="space-y-4">
              <FormAlert message={firstFieldError(payErrors) || undefined} />
              <p className="text-sm text-muted-foreground">
                Balance due: Rs {selectedFee?.balanceDue ?? 0}
              </p>
              <Input
                label="Amount (Rs)"
                type="number"
                value={payForm.amount}
                onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                error={payErrors.amount}
              />
              <Select
                label="Payment Method"
                value={payForm.paymentMethod}
                onChange={(v) => setPayForm({ ...payForm, paymentMethod: v })}
                options={[
                  { value: "CASH", label: "Cash" },
                  { value: "UPI", label: "UPI" },
                  { value: "BANK", label: "Bank Transfer" },
                  { value: "CHEQUE", label: "Cheque" },
                ]}
              />
              <Input
                label="Reference / Receipt No."
                value={payForm.transactionRef}
                onChange={(e) => setPayForm({ ...payForm, transactionRef: e.target.value })}
              />
            </div>
          </Modal>

          <Modal
            open={recurringOpen}
            onClose={() => setRecurringOpen(false)}
            title="Set Up Monthly Recurring Fee"
            footer={
              <ModalFooter
                onCancel={() => setRecurringOpen(false)}
                onSubmit={handleRecurring}
                loading={submitting}
                submitLabel="Save Plan"
              />
            }
          >
            <div className="space-y-4">
              <FormAlert message={firstFieldError(recurringErrors) || undefined} />
              <Select
                label="Apply to"
                value={recurringForm.applyToAllStudents ? "all" : "selected"}
                onChange={(v) =>
                  setRecurringForm({
                    ...recurringForm,
                    applyToAllStudents: v === "all",
                    selectedStudentIds: v === "all" ? [] : recurringForm.selectedStudentIds,
                  })
                }
                options={[
                  { value: "all", label: "All active students" },
                  { value: "selected", label: "Selected students" },
                ]}
              />
              {!recurringForm.applyToAllStudents && (
                <div>
                  <p className="mb-2 text-sm font-medium">Students</p>
                  <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border border-border p-2">
                    {students.map((s) => (
                      <label
                        key={s.id}
                        className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-accent/50"
                      >
                        <input
                          type="checkbox"
                          checked={recurringForm.selectedStudentIds.includes(s.id)}
                          onChange={() => toggleRecurringStudent(s.id)}
                        />
                        <span className="text-sm">{s.name}</span>
                      </label>
                    ))}
                    {students.length === 0 && (
                      <p className="text-sm text-muted-foreground">No students yet. Add students first.</p>
                    )}
                  </div>
                  {recurringErrors.students && (
                    <p className="mt-2 text-xs text-destructive">{recurringErrors.students}</p>
                  )}
                  {recurringForm.selectedStudentIds.length > 0 && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {recurringForm.selectedStudentIds.length} student(s) selected
                    </p>
                  )}
                </div>
              )}
              <Input
                label="Fee Title"
                value={recurringForm.title}
                onChange={(e) => setRecurringForm({ ...recurringForm, title: e.target.value })}
                placeholder="Monthly tuition"
                error={recurringErrors.title}
              />
              <Input
                label="Amount (Rs)"
                type="number"
                value={recurringForm.amount}
                onChange={(e) => setRecurringForm({ ...recurringForm, amount: e.target.value })}
                error={recurringErrors.amount}
              />
              <Input
                label="Due day of month (1–28)"
                type="number"
                min={1}
                max={28}
                value={recurringForm.dueDayOfMonth}
                onChange={(e) =>
                  setRecurringForm({ ...recurringForm, dueDayOfMonth: e.target.value })
                }
                error={recurringErrors.dueDayOfMonth}
              />
            </div>
          </Modal>

          <Modal
            open={paymentsOpen}
            onClose={() => setPaymentsOpen(false)}
            title={`Payments — ${selectedFee?.title ?? ""}`}
            footer={
              <Button type="button" variant="secondary" onClick={() => setPaymentsOpen(false)}>
                Close
              </Button>
            }
          >
            {payments.length === 0 ? (
              <p className="text-sm text-muted-foreground">No payments recorded yet.</p>
            ) : (
              <Table headers={["Amount", "Method", "Reference", "Date", "Status"]} isEmpty={false}>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>Rs {p.amount}</TableCell>
                    <TableCell>{p.paymentMethod || "—"}</TableCell>
                    <TableCell>{p.transactionRef || "—"}</TableCell>
                    <TableCell>{p.paidAt ? new Date(p.paidAt).toLocaleDateString() : "—"}</TableCell>
                    <TableCell>{p.status}</TableCell>
                  </TableRow>
                ))}
              </Table>
            )}
          </Modal>
        </>
      )}
    </DashboardLayout>
  );
}
