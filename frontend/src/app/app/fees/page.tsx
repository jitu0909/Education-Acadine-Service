"use client";

import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AuthLoadingScreen } from "@/components/ui/AppLoadingShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal, ModalFooter, Select } from "@/components/ui/Modal";
import { Badge, PageHeader, Table, TableCell, TableRow } from "@/components/ui/Table";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/services/api";
import type { Student, StudentFee } from "@/types";
import { IndianRupee, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function statusVariant(status: string) {
  if (status === "PAID") return "success" as const;
  if (status === "PARTIAL") return "warning" as const;
  return "default" as const;
}

export default function FeesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const isAdmin = user?.role === "INSTITUTE_ADMIN";
  const [fees, setFees] = useState<StudentFee[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<StudentFee | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [assignForm, setAssignForm] = useState({
    studentId: "",
    title: "",
    amount: "",
    dueDate: "",
  });
  const [payForm, setPayForm] = useState({
    amount: "",
    paymentMethod: "CASH",
    transactionRef: "",
  });

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [user, loading, router]);

  const load = () => api.getFees().then(setFees).catch(console.error);

  useEffect(() => {
    if (user) {
      load();
      if (isAdmin) {
        api.getStudents().then((r) => setStudents(r.content)).catch(console.error);
      }
    }
  }, [user, isAdmin]);

  const openAssign = () => {
    setAssignForm({ studentId: "", title: "", amount: "", dueDate: "" });
    setAssignOpen(true);
  };

  const openPay = (fee: StudentFee) => {
    setSelectedFee(fee);
    setPayForm({
      amount: String(fee.balanceDue),
      paymentMethod: "CASH",
      transactionRef: "",
    });
    setPayOpen(true);
  };

  const handleAssign = async () => {
    setSubmitting(true);
    try {
      await api.createFee({
        studentId: Number(assignForm.studentId),
        title: assignForm.title,
        amount: Number(assignForm.amount),
        dueDate: assignForm.dueDate || null,
      });
      setAssignOpen(false);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to assign fee");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePay = async () => {
    if (!selectedFee) return;
    setSubmitting(true);
    try {
      await api.recordFeePayment(selectedFee.id, {
        amount: Number(payForm.amount),
        paymentMethod: payForm.paymentMethod,
        transactionRef: payForm.transactionRef || null,
      });
      setPayOpen(false);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <AuthLoadingScreen />;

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
            ? "Assign fees to students and record manual payments"
            : "View your fee assignments and payment status"
        }
        action={
          isAdmin ? (
            <Button onClick={openAssign}>
              <Plus className="mr-2 h-4 w-4" />
              Assign Fee
            </Button>
          ) : undefined
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Badge variant="warning">{fees.filter((f) => f.status !== "PAID").length} Open</Badge>
        <Badge variant="success">{fees.filter((f) => f.status === "PAID").length} Paid</Badge>
        <Badge variant="default">
          <IndianRupee className="mr-1 inline h-3 w-3" />
          Pending: Rs {pendingTotal.toFixed(0)}
        </Badge>
      </div>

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
              <Badge variant={statusVariant(fee.status)}>{fee.status}</Badge>
            </TableCell>
            {isAdmin && (
              <TableCell>
                {fee.status !== "PAID" && (
                  <Button size="sm" variant="secondary" onClick={() => openPay(fee)}>
                    Record Payment
                  </Button>
                )}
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
              <Select
                label="Student"
                value={assignForm.studentId}
                onChange={(v) => setAssignForm({ ...assignForm, studentId: v })}
                options={students.map((s) => ({ value: String(s.id), label: s.name }))}
                placeholder="Select student"
              />
              <Input
                label="Fee Title"
                value={assignForm.title}
                onChange={(e) => setAssignForm({ ...assignForm, title: e.target.value })}
                placeholder="Monthly tuition — March"
              />
              <Input
                label="Amount (Rs)"
                type="number"
                value={assignForm.amount}
                onChange={(e) => setAssignForm({ ...assignForm, amount: e.target.value })}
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
              <p className="text-sm text-muted-foreground">
                Balance due: Rs {selectedFee?.balanceDue ?? 0}
              </p>
              <Input
                label="Amount (Rs)"
                type="number"
                value={payForm.amount}
                onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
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
        </>
      )}
    </DashboardLayout>
  );
}
